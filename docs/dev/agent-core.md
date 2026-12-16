# AI Agent 核心与 Ghost Blocks

> 这一章讲清楚两件事：**右侧慢工出细活的 Agent 侧边栏是怎么跑起来的**，以及**画布上毫秒级响应的幽灵积木（Ghost Blocks）是怎么做到的**。

## TinadecCoreLite：精简到极致的 4 模块无头核心

我们没有在 AgentWarp 里硬写一套新的 Agent 循环，而是基于 MIT 协议的 `TinadecCore` 裁剪出一个轻量、跨平台的共享无头核心——**TinadecCoreLite**。

裁剪原则很简单：**只留核心大脑，砍掉平台包袱**（比如移除仅限 Windows 的 `ConPtyTerminalHost` 终端绑定和 `ProtectedData` 加密绑定），让它在 Windows、macOS、Linux 上都能跑得一样轻快。

它只包含 **4 个职责清晰的模块**：

| 模块 | 大白话角色 | 负责什么 |
| :--- | :--- | :--- |
| **`Abstractions`** | 合同与接口定义 | 定义模型、工具、消息、审批状态的标准数据结构，谁也不依赖谁的具体实现 |
| **`Engine`** | 调度大脑 | 负责多轮对话循环、上下文拼装、调用大模型、解析工具调用指令 |
| **`Governance`** | 安全门卫 | 权限校验、高危操作拦截、限流与策略控制 |
| **`Host`** | 宿主适配层 | 对接具体运行环境（在 AgentWarp 里就是对接 Tauri 后端和 `OneBlock` 网关） |

---

## `Bus(seq) + SSE + Deferred`：像餐厅叫号机一样有条不紊

AI 在改项目时最怕两件事：一是前端界面不知道它干到哪一步了（黑盒卡死），二是它不打招呼就把你的核心角色删了。

我们结合了 `opencode` 和 `cline` 的成熟交互模式，核心机制用大白话来说就是一个**带暂停功能的餐厅叫号系统**：

1. **`Bus(seq)`（严格递增的叫号单）**：Agent 发出的每一个动作（思考中、准备读角色、准备改积木、工具执行结果）都会盖上一个严格递增的序号 `seq`。哪怕网络微抖，前端也能按序号把事件排得整整齐齐，绝不乱序。
2. **`SSE`（Server-Sent Events 实时广播）**：通过单向流把 `Bus(seq)` 上的事件实时推给右侧 AI 侧边栏，用户能实时看到 AI 正在看哪个角色、打算改哪几行 `Scratch-IR`。
3. **`Deferred`（挂起审批票据）**：当 AI 想要执行**有写入或破坏性风险的操作**（比如修改 `code.scratchdsl`、删除造型、调用外部命令行）时，引擎不会直接硬改，而是触发一个 `Deferred` 挂起状态——相当于厨师把菜端到出餐口前，先递一张确认单给侧边栏的 `PendingPrompts`：
   - 用户点 **Approve（批准）**：拿着这张票据继续往下跑；
   - 用户点 **Reject（拒绝）**：打回给 AI，告诉它“用户不同意这样改，换个方案”。

---

## `CheckpointDiff`：改砸了一键后悔

就算用户点了批准，有时候运行起来才发现“哎呀，这个逻辑把碰撞搞坏了”。

所以我们在 Agent 每次真正写入修改前，都会自动触发 **`CheckpointDiff`**：
- 在动刀子之前，Rust 后端自动对受影响的文件拍一张**轻量级快照（Checkpoint）**；
- 改动完成后，前端立刻结合 [Visual Block Diff](/dev/git-deconstruction#visual-block-diff-可视化积木对比) 展示红/黄/绿差异；
- 只要你不满意，点一下 **Restore / 回滚**，一秒恢复到 AI 动手前的干净状态。

---

## Ghost Blocks（幽灵积木）极速补全通道

用户在积木区拖积木时，想要的是 VS Code Copilot 那种“刚停下手半秒，半透明代码就浮出来，`Tab` 一按直接补全”的爽感。**如果每次停顿都去走一遍重型 Agent 侧边栏循环，黄花菜都凉了。**

因此，Ghost Blocks 走一条**完全旁路（Bypass）的极速通道**：

1. **直接对话模型网关**：不经过 `TinadecCoreLite` 的多轮规划，前端直接把当前光标附近的精简上下文发给轻量补全模型（或本地 Ollama / 未来的端侧 FIM 模型）。
2. **`AbortController` 随时掐断旧请求**：用户拖积木、打字速度很快。只要新的操作发生，前端立刻用 `AbortController` 取消上一次还没返回的请求，保证**不浪费 Token、不出现“几秒前的幽灵突然闪现”**。
3. **非侵入式注入 `.blocklyGhostGroup` 图层**：
   - 记住一个关键前提：**`scratch-blocks` 是 2016–2018 年的 Blockly 垂直分支**，不是现代 Blockly v9/v10！
   - 我们**绝不魔改 `scratch-blocks` 源码本身**，而是通过**非侵入式的装饰器 / Monkey-Patching**，在工作区 SVG 内挂载一个专门的 `.blocklyGhostGroup` 图层来绘制半透明的幽灵积木；
   - 按 **`Tab`** 键：把幽灵积木正式实例化写入工作区；
   - 按 **`Esc`** 键（或继续拖动其他积木）：瞬间清空 `.blocklyGhostGroup`。
