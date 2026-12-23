# Agent 内核（Liunium）、Ghost Blocks 与防幻觉

本文档定义 AgentWarp 的 `.NET 11` 无头 Agent 内核（`Liunium v0.1.0` + `LiuniumAgent v0.1.0`）、本地 `/api/v1` + SSE 事件契约、`CheckpointDiff` 防护回滚、Ghost Blocks 快速补全管线、Block-LSP + 2-Tick Dry-Run 防幻觉门禁、自愈扩展闭环以及 Stage Use 感知/输入桥接。

## 1. Liunium `v0.1.0` + LiuniumAgent `v0.1.0` 无头内核

Agent 内核以独立 `.NET 11` sidecar 进程运行，仅监听 `127.0.0.1` 随机空闲端口，由 Tauri 2 宿主在启动时注入一次性 Bearer Token。

### 1.1 核心模块职责

| 模块 | 层次 | 职责 |
| --- | --- | --- |
| `DmaEA` | 内核层 | 多智能体/多任务执行编排器与状态机调度 |
| `TinaChat` | 内核层 | 会话上下文窗口管理、系统提示拼装与流式响应聚合 |
| `Models` + `ModelHealthRegistry` | 内核层 | 统一模型路由（云端/本地/端侧）、延迟探测、熔断降级与健康评分 |
| `Governance` | 内核层 | 策略裁决、敏感操作审批队列与工具权限分级 |
| `Lifecycle` | 内核层 | 进程启停、优雅退出、心跳响应与崩溃前状态落盘 |
| `LoopGuard` | 内核层 | 最大步数、重复工具调用检测与 Token 预算硬熔断 |
| `Storage.Migrations.Sqlite` | 内核层 | 本地会话历史、审批审计与模型指标 SQLite 持久化与 schema 迁移 |
| `ToolHost` (`PathGuard`) | Layer 2 | POSIX 语义路径规范化守卫，阻止符号链接逃逸、`..` 穿越与工作区外写入 |
| `ToolHost` (`McpBridge`) | Layer 2 | 标准 MCP 工具发现、参数 schema 校验与受控调用桥接 |

### 1.2 `/api/v1` 与 SSE 事件 Schema

前端通过 `GET /api/v1/sessions/<sessionId>/events?after_seq=<n>` 订阅服务端事件流。每条事件携带单调递增整数 `seq`，断线重连时传入最后确认的 `after_seq` 即可无丢包、无重复回放未消费事件。

| 事件类型 (`event`) | 关键 Payload 字段 | 触发时机 |
| --- | --- | --- |
| `token_delta` | `{ seq, sessionId, messageId, delta }` | 模型流式生成文本或推理片段 |
| `tool_start` | `{ seq, sessionId, callId, toolName, argsSummary }` | 开始执行工具调用 |
| `tool_end` | `{ seq, sessionId, callId, status, durationMs, outputPreview }` | 工具执行完成或失败 |
| `approval_required` | `{ seq, sessionId, approvalId, toolName, riskLevel, diffPreview }` | 触发写文件、非沙箱扩展或高风险操作，等待用户裁决 |
| `error` | `{ seq, sessionId, code, message, recoverable }` | 模型异常、LoopGuard 熔断或内部错误 |

SSE 帧示例：

```text
id: 42
event: approval_required
data: {"seq":42,"sessionId":"ses_01","approvalId":"apr_09","toolName":"extension.run_unsandboxed","riskLevel":"high","diffPreview":"+ fs:write ./data/log.txt"}
```

### 1.3 `CheckpointDiff` SHA-256 防护回滚

在 Agent 执行任何包含写副作用的工具批次前，内核自动创建不可变检查点：

- 遍历受影响文件集合，计算变更前后的内容 SHA-256 与清单摘要 `manifestSha256`。
- 回滚请求必须携带目标 `checkpointId` 与前端展示确认的 `expectedSha256`。
- 若工作区文件在回滚前已被外部编辑器修改导致哈希不一致，立即拒绝执行并返回 `E_CHECKPOINT_HASH_MISMATCH`，避免静默覆盖用户手工改动。

## 2. Ghost Blocks 快速补全管线

Ghost Blocks 在用户编辑积木时提供低延迟行内灰影补全，设计目标是不阻塞 Blockly 主线程与拖拽交互。

### 2.1 SVG 覆盖层与渲染隔离

- 在 `scratch-blocks` 工作区 SVG 根容器内挂载独立图层 `.blocklyGhostGroup`（设置 `pointer-events: none`），与正式积木 DOM 完全隔离。
- 补全建议仅在该图层渲染半透明预览块（透明度由 `--aw-ghost-block-opacity` 控制），拒绝或取消时直接清空该图层子节点，避免污染撤销栈（Undo Stack）。

### 2.2 自适应防抖、取消与双级缓存

- **自适应防抖**：单步轻量操作（光标悬停、刚吸附单块）采用 `250ms` 防抖；连续快速编辑或大型脚本上下文采用 `450ms` 防抖。
- **`AbortController`**：每次触发新请求前立即中止上一条未决请求；丢弃一切过期 `requestId` 对应的延迟响应。
- **双级缓存**：
  - **L1 LRU 哈希缓存**：以当前光标周围归一化 DSL 片段哈希为键，缓存最近 256 条补全结果（毫秒级命中）。
  - **L2 Trie 前缀缓存**：按脚本上下文前缀树索引候选积木序列，支持用户输入前 1–2 个积木时直接复用后缀补全。

### 2.3 几何吸附与 C-Block 包围盒拉伸

- 计算目标父块连接点（`previousConnection` / `nextConnection` / `outputConnection`）的绝对工作区坐标，将幽灵块精确吸附至预览锚点。
- 当 Ghost Block 被插入 C-Block（如 `control.if_then`、`control.repeat`）的 `SUBSTACK` 内部时，通过临时重写/代理目标块的 `renderDraw_` 高度偏移量动态拉伸外层 C-Block 包围盒；拒绝补全时立即恢复原始高度并触发一次轻量重绘。

### 2.4 Capture 阶段键盘拦截

在工作区容器上以 `{ capture: true }` 注册 `keydown` 监听器，确保按键优先于 Blockly 内置快捷键与浏览器焦点跳转：

- `Tab`：当 `.blocklyGhostGroup` 存在有效建议时，`preventDefault()` + `stopPropagation()`，将 Ghost IR 原子提交至正式工作区并写入单条 Undo 事务。
- `Esc`：立即取消未决 `AbortController`、清空 `.blocklyGhostGroup` 并恢复 C-Block 原始包围盒高度。

## 3. Block-LSP 符号采集与 Headless VM 2-Tick Dry-Run

为防止 AI 生成“幻觉积木”（不存在的变量、错误的扩展 opcode 或死循环），所有由 Agent 生成的 DSL 在写入正式工作区前必须经过双层静态/动态门禁：

### 3.1 Block-LSP 符号采集器

从当前工程实时采集并索引符号表：

- 全局与角色级变量、列表、广播名称集合；
- 造型名、声音名、角色名清单；
- `@custom.define` 签名与参数列表；
- 三源 Opcode 白名单（内置 + 已加载扩展 + 本地自定义）。

任何未命中符号表或类型不匹配的补全立即标记诊断码并阻断自动提交。

### 3.2 Headless VM 2-Tick Dry-Run

通过静态校验后的候选脚本会被载入独立的无头 `scratch-vm` 沙箱实例（不绑定屏幕渲染与音频输出）：

1. 克隆当前工程快照状态，注入候选脚本并触发对应 Hat 入口。
2. 以受控时间预算连续执行 **2 个逻辑 Tick**（覆盖初始化赋值与首帧条件分支求值）。
3. 捕获运行时异常、未捕获 Promise 拒绝、类型 NaN 扩散或单 Tick 超时（如无让步 `forever` 死循环）。
4. 若通过，将候选提交至正式工作区；若失败，将结构化报错与符号快照回传给 `LiuniumAgent` 自动修正。

## 4. 自愈扩展闭环（Self-Healing Extension Loop）

针对 AI 编写或修改的自定义积木扩展（TypeScript）：

1. **静态类型校验**：调用受限工作区 `tsc --noEmit` 校验扩展源码与 `Scratch.BlockType` 接口兼容性。
2. **沙箱运行校验**：在隔离 iframe/Worker 沙箱中加载编译产物，调用 `getInfo()` 并挂接 `console.error` 与 `window.onerror` 捕获器。
3. **自动修复循环**：若存在编译错误或运行时异常，将精简错误堆栈注入修复提示词交由 Agent 重写，最多重试 `3` 次；超过上限则停止自动写入并向用户展示完整诊断报告。

## 5. Stage Use 感知与输入桥接

Stage Use 允许 Agent 在用户授权后观察舞台并执行验证操作（详见 [AI 扩展与 Stage Use](/guide/ai-extensions-and-stage-use)）：

- **视觉感知桥接**：定时或按需截取 `scratch-render` 画布帧（低分辨率 JPEG/PNG 缩略图），附带角色坐标、当前造型、可见性与变量监视器数值的结构化 JSON 快照。
- **输入注入桥接**：通过受控接口向 `scratch-vm` IO 层注入绿旗点击、按键按下/松开（`keyboard`）、鼠标移动与点击（`mouse`），操作全程在状态栏显示可见指示器，用户可随时一键接管并中断。
