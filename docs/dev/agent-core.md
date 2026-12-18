# AI Agent 核心与 Ghost Blocks

本文档说明 AgentWarp 如何通过轻量无头引擎 **TinadecCoreLite** 支撑右侧 AI 侧边栏，以及如何通过独立极速通道实现低延迟的 **Ghost Blocks（幽灵积木）** 实时补全。

## 共享无头核心：TinadecCoreLite

将 AI 调度能力抽离为与界面无关的无头核心，可以使 AgentWarp 与团队其他项目共享同一套审批、会话与治理机制。

**TinadecCoreLite** 是对 MIT 协议 `TinadecCore` 的跨平台轻量化裁剪版本，保留了核心交互所需的 4 个模块，同时移除了仅限 Windows 的重型依赖（如 `ConPtyTerminalHost` 与 `ProtectedData` 绑定）：

| 模块 | 职责说明 | 裁剪与跨平台原则 |
| --- | --- | --- |
| `Abstractions` | 定义消息、工具调用、审批请求、快照与事件总线的标准接口 | 纯协议与类型定义，无任何操作系统或 UI 依赖 |
| `Engine` | 管理多轮对话循环、上下文拼接、工具调度与流式输出解析 | 仅依赖抽象接口，不直接操作文件系统或 `scratch-blocks` |
| `Governance` | 执行权限策略、风险操作分类与用户审批拦截 | 所有写入类操作默认进入待审批状态，禁止静默绕过 |
| `Host` | 提供跨平台宿主适配层（事件分发、取消信号、凭据接口） | 已移除 `ConPtyTerminalHost` 与 `ProtectedData` 等平台绑定 |

## 事件与审批模型：`Bus(seq) + SSE + Deferred`

有序事件流与可挂起审批机制可以确保 AI 在执行修改操作前始终等待用户确认，并且在界面重连时不会丢失状态。

该模型结合了有序事件总线与侧边栏审批队列（`PendingPrompts`）的优点，整体流程如下：

```text
[TinadecCoreLite Engine]
        |
        | 1. 生成写操作意图（例如修改 Hero 角色脚本）
        v
[Governance] 创建 Deferred 挂起对象并分配递增序号 seq
        |
        | 2. 通过 Bus(seq) + SSE 推送至前端
        v
[AI 侧边栏: PendingPrompts]
   展示修改摘要、目标文件与“允许 / 拒绝”按钮
        |
        +--- 用户点击“允许” ---> 回传 approve(seq) ---> Deferred 恢复执行
        |                                                (触发快照与写入)
        +--- 用户点击“拒绝” ---> 回传 reject(seq)  ---> 取消操作并告知模型
```

### 事件载荷示例

前端通过单调递增的 `seq` 字段对 SSE 事件流进行顺序消费与断线补齐：

```json
{
  "seq": 42,
  "type": "approval_required",
  "promptId": "prompt_01",
  "action": "apply_dsl_patch",
  "target": "sprites/Hero/code.scratchdsl",
  "summary": "为 Hero 角色的跳跃脚本增加重力下落逻辑",
  "requiresCheckpoint": true
}
```

### 关键设计点

- **递增序号 `seq`**：每条事件与审批请求都带有一个单调递增序号。当侧边栏短暂关闭或重连时，前端只需上报最后收到的 `seq`，即可按序补齐遗漏事件与未决 `PendingPrompts`。
- **实时流式传输（SSE）**：AI 的思考摘要、工具进度与文本回复通过 Server-Sent Events 逐步渲染，减少用户等待焦虑。
- **挂起与恢复（`Deferred`）**：高风险操作在 `Governance` 层直接挂起等待结果，不会因前端渲染阻塞而误执行，也不会因超时自动同意。

## 预编辑快照与回滚：`CheckpointDiff`

`CheckpointDiff` 在每次 AI 修改项目前自动保留可恢复现场，让用户能够安心试错并随时一键回滚。

1. **自动快照**：当用户批准某个写入操作后，Rust 后端先将受影响角色的 `code.scratchdsl` 与 `sprite.json` 复制到会话级快照区域，并记录唯一检查点标识。
2. **结构化对比**：写入完成后，Diff 引擎立即计算新旧版本差异，在侧边栏列出受影响的角色与增删改数量，同时驱动 `scratch-blocks` 的 Visual Block Diff 高亮。
3. **一键回滚**：如果运行效果不符合预期，用户点击侧边栏或底部变更条的“回滚”按钮，后端原子恢复该检查点下的所有文件，并通知前端重新加载受影响角色。

## Ghost Blocks 极速补全通道

Ghost Blocks 绕过重型 Agent 对话循环，为用户提供像代码编辑器行内补全一样的低延迟积木预测体验。

日常搭建积木时，用户需要的是几百毫秒内出现的轻量建议，而不是等待多轮规划与审批弹窗。因此，Ghost Blocks 走一条独立的直连通道：

```text
用户拖动/悬停积木
        |
        v
防抖触发 (Debounced) ---> 创建新的 AbortController
        |                 (自动取消上一个未完成的旧请求)
        v
极速直连多模型网关 (Cloud / 本地 Ollama / 未来端侧模型)
        |
        v
轻量校验 (Opcode 白名单与槽位匹配)
        |
        v
在 scratch-blocks 的 .blocklyGhostGroup SVG 图层渲染半透明积木
        |
        +--- 按 Tab  ---> 写入真实工作区并清空幽灵层
        +--- 按 Esc  ---> 立即清除幽灵层
        +--- 继续拖动 ---> 中止请求并清除幽灵层
```

### 在 `scratch-blocks` 上的非侵入式实现约束

`scratch-blocks` 基于 2016–2018 年的 Blockly 垂直分支，其内部 API 与现代 Blockly v9/v10 差异巨大。实现幽灵积木层时必须遵守以下原则：

- **非侵入式装饰器与补丁**：将 Ghost Blocks 逻辑封装在独立的扩展模块中，通过轻量装饰器或显式钩子挂载到工作区实例，避免直接大规模改写 `scratch-blocks` 核心源码。
- **独立 SVG 图层 `.blocklyGhostGroup`**：所有预测积木均渲染在专属的 `.blocklyGhostGroup` 图层内，设置 `pointer-events: none` 与半透明样式，确保不会误触发真实积木的碰撞吸附或历史记录栈。
- **严格的请求取消**：每次输入变化、切换角色或关闭补全时，必须调用前一次请求的 `AbortController.abort()`，防止迟到的旧响应覆盖当前界面状态。
- **核实真实源码**：任何涉及工作区 SVG 节点、坐标换算或连接点（connection）的方法调用，必须在项目实际引用的 `scratch-blocks` 源码中逐一核实。

## IDE 特化层边界

将 AgentWarp 专属能力隔离在特化层中，可以保持共享核心 `TinadecCoreLite` 的纯净与可复用性。

| 能力 | 归属层级 | 说明 |
| --- | --- | --- |
| `Bus(seq)`、SSE 流、`Deferred` 审批框架 | `TinadecCoreLite` 共享核心 | 与具体应用无关，可复用于其他项目 |
| 多模型网关适配与基础重试策略 | `TinadecCoreLite` / 后端网关 | 统一对接免费入门 API、OpenAI 兼容接口与本地 Ollama |
| `CheckpointDiff` 快照与 Visual Block Diff 推送 | AgentWarp IDE 特化层 | 强绑定 `.sb3` / Git 解构目录与积木画布 |
| Ghost Blocks 极速补全与 `.blocklyGhostGroup` 渲染 | AgentWarp IDE 特化层 | 绕过主 Agent 循环，直接服务于 `scratch-blocks` 交互 |

## Phase 3 验收检查清单

- [ ] `TinadecCoreLite` 可在 macOS、Windows 与 Linux 上独立编译通过，不含仅限 Windows 的依赖绑定。
- [ ] 在审批挂起期间关闭并重新打开侧边栏，可通过 `seq` 完整恢复 `PendingPrompts` 列表。
- [ ] 执行任意 AI 写入操作后触发一键回滚，工作区积木与磁盘目录完整恢复至编辑前状态。
- [ ] 快速连续拖动积木时，旧的补全请求被 `AbortController` 及时取消，`.blocklyGhostGroup` 不出现残留节点。

## 下一步阅读

- 了解 `Scratch-IR` 如何保证 AI 生成结果合法：[Scratch-IR 与 DSL 规范](/dev/scratch-ir-dsl)
- 查看外部 AI 如何接入编辑器：[OneBlock 协议简介](/oneblock/overview)
- 了解 IDE 插件与积木扩展的安全边界：[插件安全边界与编译器规划](/dev/plugin-and-compiler)
