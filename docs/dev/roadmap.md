# 开发路线图与逐步 Rust 替换策略

本文档定义 AgentWarp 从规范冻结到全量原生化演进的工程路线图。所有阶段遵循**硬性规范先行重置（Spec-First Reset）**与**逐步 Rust 替换策略（Stage 0 → Stage 5）**：任何阶段交付时必须可在目标平台原生编译、离线启动并通过真实端到端冒烟验证，严禁使用 Mock 数据替代真实积木/舞台/文件链路，严禁在构建脚本中使用 `replaceAll` 等字符串补丁 hack 篡改上游源码。

## 1. 重置原则与物理隔离

旧原型因早期混合了运行时字符串注入、非受控 UI 补丁及伪数据占位，已不具备持续演进基础。重启工程执行以下硬性隔离：

- **物理隔离**：历史原型代码仅保留为只读归档参考，禁止以复制粘贴或 submodule 形式进入新主仓库。
- **规范冻结**：任何前端改造、IPC 契约或 IR 字段变更，必须先在对应设计规范（如 [系统架构与 Tauri IPC 契约](/dev/architecture)、[Scratch-IR 与 DSL 正式规范](/dev/scratch-ir-dsl)）落地并通过评审。
- **单一上游基线**：前端直接基于上游 `turbowarp-gui` 分支 `feat/agentwarp-ui` 进行源码级改造，所有变更纳入标准 Git 提交历史与代码审查。
- **零假数据门禁（Zero-Mock Gate）**：每个 Stage 的验收必须基于真实 `.sb3` 文件、真实 `scratch-vm` 执行周期、真实文件系统与真实 Git 仓库操作。
- **文档与代码同步**：每次变更遵循 [工程仓库规范、本地构建与协作测试](/dev/contributing) 的 Docs-First PR 流程。

## 2. 逐步 Rust 替换总览

| 阶段 | 核心目标 | 关键替换/新增组件 | 前端引擎 | 持久化/版本层 | AI 与运行层 |
| --- | --- | --- | --- | --- | --- |
| Stage 0 | 原生桌面骨架与真实离线闭环 | 改造版 `turbowarp-gui` + 薄 Tauri 2 宿主 | `scratch-blocks` (SVG) | 本地 `.sb3` 读写 | 无（纯编辑） |
| Stage 1 | 无损解构与 IR 引擎 | Rust `sb3-core`、`oneblock-ir` crates | `scratch-blocks` (SVG) | 解构目录 + `project.meta.json` | 无 |
| Stage 2 | 可视化 Git 与国内友好同步 | Rust `git2`/CLI 引擎 + Diff 引擎 | `Visual Block Diff` | Commit Graph / 3-way Merge | 无 |
| Stage 3 | Headless Agent 与防幻觉闭环 | `Liunium v0.1.0` + `LiuniumAgent v0.1.0` | Ghost Blocks + Block-LSP | `CheckpointDiff` (SHA-256) | 2-Tick Dry-Run + Stage Use |
| Stage 4 | 双轨运行、原生编译与端侧模型 | `oneblock-cc` + 0.5B 端侧模型 | 保持兼容 + 导出面板 | 与 Stage 2/3 共用 | TurboWarp JS / Rust Native |
| Stage 5 | 高性能画布替换 | Rust/WASM/`wgpu` 积木画布 | `wgpu` 渲染（10,000+ 积木） | 完全兼容 IR/Git | 全链路原生加速 |

## 3. 分阶段交付与退出标准（Exit Criteria）

### Stage 0：原生 VS Code 骨架与薄 Tauri 2 宿主

**工程范围**

- 直接修改上游 `turbowarp-gui` 源码实现单一原生 VS Code 布局骨架（`dockview` + `allotment` + `@vscode/codicons`），详情见 [UI 骨架、Token 皮肤与原版源码改造点](/dev/ui-and-theming)。
- 实现 Token 皮肤系统，提供 `Dark Modern`（默认）、`Light Modern`、`TurboWarp Classic` 三套预设及 Focus Mode。
- 构建最小化 Tauri 2 Rust 宿主，提供原生窗口管理、文件对话框、离线 `.sb3` 读取与保存以及 `asset://` 协议静态资源映射。
- 构建管线不得包含任何针对 `node_modules` 或 `turbowarp-gui` 源码的 `replaceAll` 正则注入脚本。

**退出标准检查清单**

- [ ] Windows、macOS（Apple Silicon / Intel）与 Linux 至少双平台可原生构建出离线安装包。
- [ ] 断网环境下可新建项目、拖放真实 Scratch 积木、点击绿旗运行舞台并产生声音/画面反馈。
- [ ] 可真实导入外部 `.sb3` 文件并完整导出，二次在 TurboWarp 官方桌面端打开无报错、无造型/声音丢失。
- [ ] 三套 Token 皮肤切换即时生效，布局宽高与面板停靠状态在重启后按 JSON Schema 完整恢复。
- [ ] 全局检索构建脚本与 CI 配置，零 `replaceAll` 构建 hack、零运行时 Mock 桩。

### Stage 1：Rust `sb3-core` 与 `oneblock-ir` 无损往返

**工程范围**

- 新增 Rust workspace crates：`sb3-core`（负责 `.sb3` ZIP 解包、MD5 资源去重、孤儿资源 GC、确定性 JSON 序列化）与 `oneblock-ir`（负责 `project.json` ↔ `Scratch-IR AST` ↔ `code.scratchdsl` 双向转换）。
- 通过 Tauri IPC 向前端暴露打开、保存、解构与重新打包命令，契约见 [系统架构与 Tauri IPC 契约](/dev/architecture)。
- 实现 [解构目录、Git 引擎与 Visual Block Diff](/dev/git-deconstruction) 定义的目录结构与 5 条确定性序列化规则。

**退出标准检查清单**

- [ ] 至少 50 个真实社区 `.sb3` 样本（含自定义积木、嵌套 C-Block、扩展积木、变量/列表、舞台造型与音效）通过 `sb3 -> 解构目录 -> sb3` 往返测试。
- [ ] 重复保存同一未修改工程时，`project.meta.json`、`sprite.json` 与 `code.scratchdsl` 字节级哈希完全一致（零无意义 diff）。
- [ ] 未知扩展 opcode 与未建模字段经 `@raw(...)` 透传后无损保留。
- [ ] 非法 DSL 输入可准确返回 `E_SYNTAX`、`E_UNKNOWN_OPCODE`、`E_MISSING_EXT`、`E_INVALID_INPUT`、`E_DANGLING_PTR` 错误码与行列号。

### Stage 2：可视化 Git 引擎与国内友好同步

**工程范围**

- 在 Rust 宿主集成 `git2`（或受控系统 Git CLI），实现提交、分支切换、日志查询、暂存/回滚与 3-way 合并。
- 实现 `Commit Graph` 数据契约与前端可视化图形视图。
- 实现 `Visual Block Diff`：语义级增/删/改着色（绿/红/黄）与纯 `@pos(x, y)` 位置变更弱提示。
- 支持 Gitee / AtomGit 直连、用户自定义 HTTP/SOCKS5 代理及操作系统钥匙串（Keychain / Credential Manager / Secret Service）凭据托管。

**退出标准检查清单**

- [ ] 连续修改两个角色的脚本并提交后，`Commit Graph` 正确反映父子拓扑与分支指针。
- [ ] 仅拖动积木位置不改逻辑时，`Visual Block Diff` 仅显示 `@pos` 弱提示，不触发逻辑冲突误报。
- [ ] 在两个分支对同一角色并发修改后执行合并，可正确检测冲突并在三路视图中完成人工裁决并重新打包为可运行 `.sb3`。
- [ ] 国内网络直连 Gitee / AtomGit 推拉成功，Token 仅存入 OS Keychain，不以明文落盘至仓库或配置文件。

### Stage 3：Liunium Agent 内核、Ghost Blocks 与防幻觉闭环

**工程范围**

- 集成 `.NET 11` 无头内核 `Liunium v0.1.0` 与 `LiuniumAgent v0.1.0` sidecar，详情见 [Agent 内核（Liunium）、Ghost Blocks 与防幻觉](/dev/agent-and-ghost-blocks)。
- 启用 Layer 2 `ToolHost`（POSIX `PathGuard` 与 `McpBridge`）、`/api/v1` REST 与 SSE 事件流（支持 `after_seq` 断线重放）、`CheckpointDiff`（SHA-256 校验回滚）。
- 前端实现 Ghost Blocks 快速路径（`.blocklyGhostGroup`、`250ms`/`450ms` 自适应防抖、`AbortController`、L1 LRU + L2 Trie 缓存、几何吸附与 C-Block 包围盒拉伸）。
- 启用 Block-LSP 符号采集与 Headless VM 2-Tick Dry-Run 防幻觉门禁。
- 打通自愈扩展闭环（`tsc --noEmit` + 沙箱 `console.error` 捕获）与 Stage Use 感知/输入桥接。

**退出标准检查清单**

- [ ] Sidecar 随 Tauri 主进程启停，无僵尸进程残留；异常崩溃后 UI 可通过 `liunium_status` 感知并拉起恢复。
- [ ] SSE 断连重连后通过 `after_seq` 无丢包、无重复回放 `token_delta`、`tool_start`、`tool_end`、`approval_required` 与 `error` 事件。
- [ ] Ghost Blocks 补全在取消/连击场景下无悬空 SVG 节点；`Tab` 接受、`Esc` 拒绝在 Capture 阶段可靠拦截，不误触发工作区快捷键。
- [ ] 构造含不存在变量或缺失扩展的 AI 生成脚本，2-Tick Dry-Run 与 Block-LSP 在写入工作区前准确拦截并触发修正重试。
- [ ] 任意破坏性 Agent 工具调用均可在 `CheckpointDiff` 中按 SHA-256 精确回滚至执行前快照。

### Stage 4：双轨运行时、`oneblock-cc` 与端侧模型

**工程范围**

- 支持运行时双轨切换：`TurboWarp JS`（高兼容默认轨道）与 `Rust Native`（高性能实验轨道）。
- 集成 `oneblock-cc` 编译器，支持将 `.sb3` 降级为 `OneBlock IR`，生成 Python + `pygame` 或 C++ + `Raylib` 工程及独立可执行文件，详情见 [插件沙箱、Skills、端侧模型与 oneblock-cc](/dev/plugins-edge-and-compiler)。
- 引入 3 个 ~0.5B 端侧垂直模型（Scratch FIM、NL2Scratch、Multimodal SVG），提供标准版与轻量版 GGUF/ONNX 量化层级。
- 完整落地双轨插件系统（IDE 插件 / Block Extension 权限沙箱）与 `/skill-creator` 技能系统。

**退出标准检查清单**

- [ ] 同一基准项目可在 `TurboWarp JS` 与 `Rust Native` 双轨间切换执行并对比帧率与行为差异报告。
- [ ] `oneblock-cc` 可将典型交互小游戏编译为独立可运行 Python+`pygame` 与 C++ + `Raylib` 产物，30 FPS 协作调度器行为稳定。
- [ ] 离线状态下可在本地 CPU/GPU 推理运行至少一套轻量级 FIM 端侧模型，无外部网络请求依赖。
- [ ] 越权 Block Extension 在沙箱内被权限枚举（`hardware`/`network`/`fs`）明确拦截并记录审计日志。

### Stage 5：Rust/WASM/`wgpu` 高性能积木画布

**工程范围**

- 以 Rust/WASM/`wgpu` 渲染引擎逐步替代历史 `scratch-blocks` SVG DOM 画布。
- 保持与 `Scratch-IR AST`、Ghost Blocks、`Visual Block Diff` 及无障碍键盘导航的协议兼容。
- 针对超大型项目（10,000+ 积木）建立分块剔除（Frustum Culling）、合批渲染与增量布局引擎。

**退出标准检查清单**

- [ ] 加载含 10,000+ 积木的真实大型工程时，平移与缩放帧率稳定达到 60 FPS（中端集显设备）。
- [ ] 积木拖拽吸附、C-Block 动态拉伸、注释卡片与 Ghost Blocks 交互与 SVG 版本行为一致。
- [ ] 支持无缝回退开关至原版 SVG 画布以保障极限场景兼容性。

## 4. 并行轨道：OneBlock `/oneblock/v1`

OneBlock 开放协议轨道（`/oneblock/v1`）与 Stage 1–4 并行推进，其权威协议规范维护于外部站点 `https://xiguaooo.github.io/oneblock-docs/`。站内总览入口见 [OneBlock 协议总览](/oneblock/overview)。

并行协作边界如下：

- **IR 契约对齐**：AgentWarp 的 `oneblock-ir` crate 与 `oneblock-cc` 编译器严格消费 `/oneblock/v1` 定义的指令与扩展降级语义（`BLOCK` / `LOWER` / `STUB` / `BRIDGE`）。
- **版本隔离**：主宿主通过 `oneblock_proxy` IPC 与外部/本地 OneBlock 服务通信，协议版本不兼容时明确返回结构化错误，不做静默降级猜测。
- **变更节奏**：OneBlock 规范升级不得阻塞 Stage 0–2 主线发布；每个 Minor 版本对齐后补充回归用例。
