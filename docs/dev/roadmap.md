# 开发路线图（Roadmap）

> 这份文档用大白话讲清楚：**我们为什么要推倒重来、接下来分几步走，以及哪些坑绝对不能踩。**

## 为什么我们要推倒重来（物理隔离）

之前的原型代码里，我们在 TurboWarp 原有代码上直接做了大量魔改：AI 逻辑、UI 改动、文件读写全糊在一起。结果就是：
- 改一个界面按钮，可能把积木渲染搞挂；
- 想同步上游 TurboWarp 的修复，冲突多到没法合并；
- 团队新人想接手某个模块，根本分不清哪段是原版代码、哪段是魔改代码。

所以这次我们决定**彻底推倒重来，做严格的物理隔离**：
1. **旧原型归档封存**，不往新仓库里直接复制脏代码；
2. **前后端边界锁死**：Rust 后端（Tauri）管重活和底层，TurboWarp 前端管舞台和积木，AI 核心走独立无头引擎；
3. **文档先行**：架构和协议先在 VitePress 里写清楚，再动手写代码（详见 [协作规范](/dev/contributing)）。

---

## 三阶段主线 + 一条并行线

为了不把战线拉得太长、导致“什么都想做但什么都跑不起来”，我们把开发拆成 **3 个串行主线阶段** 和 **1 条并行文档线**：

```
并行线：[OneBlock 协议规范先行] ─────────────────────────────────────────►
主线：  [Phase 1: 100% 复刻 VS Code UI] ─► [Phase 2: Git 拆解工作流] ─► [Phase 3: 接入 AI 能力] ─► [Phase 4: 编译器与端侧模型]
```

### Phase 1：100% 忠实复刻 VS Code UI（先别碰 AI！）

- **目标**：做出一个纯粹、稳定、长得和用起来都像 VS Code 的桌面端 TurboWarp IDE。
- **核心动作**：
  - 搭好 Tauri + TurboWarp 的基础工程壳子；
  - 用成熟布局库复刻 Activity Bar、主侧边栏、多标签编辑器、底部面板、状态栏、命令面板；
  - 保证 `.sb3` 打开、编辑、运行、保存 100% 正常。
- **纪律**：**这一阶段严禁塞入任何 AI 对话框或大模型调用**。地基不稳时加 AI，只会把 Bug 原因藏得更深。
- 详细做法见 [VS Code UI 复刻指南](/dev/ui-replication)。

### Phase 2：GitHub 集成与 Git 目录拆解工作流

- **目标**：干掉“一个 `.sb3` 压缩包打天下”的痛点，让 Scratch 项目真正能用 Git 做版本管理。
- **核心动作**：
  - 实现 `.sb3` 与 **Git 解构目录**（`project.meta.json` + `sprites/<Name>/code.scratchdsl` + `sprite.json` + 资源文件）之间的无损双向转换；
  - 实现**确定性保存**，避免改一块积木产生几千行假 Diff；
  - 上线 **Visual Block Diff**（绿增、红删、黄改），让用户直接在积木上看出改了什么；
  - 接通 GitHub / Gitee / AtomGit 的拉取与推送流程。
- 详细设计见 [Scratch-IR DSL 设计](/dev/scratch-ir-dsl) 与 [Git 目录拆解方案](/dev/git-deconstruction)。

### Phase 3：接入 AI Agent 侧边栏与 Ghost Blocks

- **目标**：把 AI 真正请进 IDE，而且做到“指哪打哪、随时可撤回、打字不卡顿”。
- **核心动作**：
  - 接入轻量无头核心 **TinadecCoreLite**，通过 `Bus(seq) + SSE + Deferred` 机制驱动右侧 AI Agent 侧边栏；
  - 上线 **CheckpointDiff**：AI 每次动手改项目前自动拍照快照，改砸了一键回滚；
  - 上线 **Ghost Blocks（幽灵积木）** 极速补全通道：绕过重型 Agent 循环，直接在积木区渲染半透明预测积木，`Tab` 采纳、`Esc` 取消。
- 详细架构见 [AI Agent 核心与 Ghost Blocks](/dev/agent-core)。

### 并行线：先写好 OneBlock 协议规范

- 在推进 Phase 1~3 的同时，我们在 VitePress 中并行编写 **OneBlock 协议**（`/oneblock/...`）的完整接口规范。
- **为什么要先写协议**：OneBlock 借鉴了 OneBot 的思路，用标准的 WebSocket/HTTP 协议把“IDE / 积木虚拟机”和“外部 AI Agent”彻底解耦。以后不管是自研 Agent 还是第三方工具，只要按 OneBlock 协议发指令，就能操作积木和舞台。

### 刻意延后（Phase 4）：多语言编译器与端侧小模型

以下两块非常有价值，但**必须等核心 IDE 和 OneBlock 彻底跑稳后再做**：
- **多语言编译器与原生导出**：把项目单向导出编译为 C++ / Rust / MinGW 原生 `.exe`（以及 Python / JS / Java 等），详见 [插件体系与编译器路线](/dev/plugin-and-compiler)。
- **端侧小模型（Edge Models）**：约 0.5B 参数量级的本地模型（Scratch FIM 补全、NL2Scratch 自然语言转积木、多模态 SVG 生成）。前期先通过统一多模型网关接入云端 API 和本地 Ollama 跑通体验，等数据和评测基准齐备后再替换端侧模型。

---

## 千万别踩这个坑：为什么现在不拿 Rust 重写 `scratch-vm`

团队里很容易冒出一个诱人的想法：“既然后端都用 Rust（Tauri）了，干脆把 `scratch-vm` 也用 Rust 重写一遍吧，性能起飞！”

**千万别这么干！至少现在绝对不行。** 原因很现实：

1. **兼容性的无底洞**：Scratch 的运行机制里有大量“历史遗留的微妙行为”——比如帧同步节拍（30 FPS 调度）、克隆体执行顺序、角色图层碰撞、声音与画笔的边界条件。TurboWarp 团队花了好几年才把 JS 版 `scratch-vm` 打磨到兼容几乎所有老作品。用 Rust 从零重写，前半年你全在修“为什么这个老项目跑起来和原版差 1 像素”。
2. **生态扩展直接作废**：TurboWarp 拥有海量社区积木扩展（物理引擎、3D、网络、硬件控制等），它们全都是用 JS/TS 写给 `scratch-vm` 调度的。把 VM 换成 Rust，意味着这些扩展全部不能直接用。
3. **性价比极低**：Scratch 积木项目的性能瓶颈通常不在“JS 跑不动逻辑”，而在于文件解析、大图/大项目 Diff、Git 操作、AI 通信和原生编译调度——这些**正好交给 Rust 后端来做**。

**一句话总结**：让 TurboWarp（JS/TS）继续当好“舞台与积木专家”，让 Tauri（Rust）当好“强力后勤大管家”，各干各的最擅长，这才是既快又稳的最优解。
