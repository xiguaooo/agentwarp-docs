# 系统架构总览（Architecture）

> 用一句话概括 AgentWarp 的架构：**Tauri（Rust 后端）当强力后勤大管家，TurboWarp（TS/JS 前端）当熟悉的舞台与积木前台，中间通过标准协议对话。**

## 整体架构图

```mermaid
flowchart TB
    subgraph Frontend["前端工作台：TurboWarp + VS Code UI (TypeScript / JS)"]
        UI["VS Code 布局壳 (dockview + codicons)"]
        GUI["scratch-gui & scratch-paint (Paper.js)"]
        BLOCKS["scratch-blocks (2016-2018 Blockly 垂直分支)"]
        VM["scratch-vm & scratch-render (WebGL)"]
        GHOST["Ghost Blocks 极速补全层 (.blocklyGhostGroup)"]
    end

    subgraph Backend["后勤大管家：Tauri (Rust 后端)"]
        IO["文件 I/O & .sb3 打包/解包"]
        GIT["Git 目录管理 & 确定性保存"]
        IR["Scratch-IR 双向编译器 & Opcode 白名单"]
        DIFF["Diff 引擎 (结构对比 -> 红黄绿高亮)"]
        ONEBLOCK["OneBlock 网关 (WebSocket / HTTP Action Router)"]
        COMPILER["未来扩展：外部编译器调度 (C++ / Rust / MinGW)"]
    end

    subgraph AI["AI 核心层"]
        TINADEC["TinadecCoreLite (Abstractions / Engine / Governance / Host)"]
        GATEWAY["多模型网关 (Cloud API / 本地 Ollama)"]
    end

    UI <-->|"Tauri IPC / Commands"| Backend
    BLOCKS <-->|"积木同步 & Visual Diff"| DIFF
    GHOST -.->|"极速直连 + AbortController"| GATEWAY
    TINADEC <-->|"OneBlock 协议 (/oneblock/v1)"| ONEBLOCK
    ONEBLOCK <-->|"调度 VM / 读写 DSL"| Frontend
    TINADEC <--> GATEWAY
```

---

## 为什么这样分工：前后端各司其职

### 1. Tauri（Rust 后端）= 强力后勤大管家

Rust 擅长干重活、脏活、需要高并发和严格内存安全的活。我们把以下 6 件事全部收口到 Rust 后端：

- **文件 I/O 与 `.sb3` 读写**：快速解压、校验、打包几百 MB 的 `.sb3` 资源包，不卡死界面。
- **Git 解构目录管理**：把项目拆成 `project.meta.json` 和各角色的 `code.scratchdsl`、`sprite.json`，并负责调用 Git 做状态检查、拉取、提交和推送。
- **`Scratch-IR` 解析与双向编译**：在底层的 `project.json` 和可读的 Python 风格 DSL 之间做高速、无损转换，同时执行积木白名单校验。
- **Diff 引擎**：对比两个版本的 `Scratch-IR` 或 `sprite.json`，算出精确到“哪块积木新增、删除、修改”的结构化 Diff，推给前端高亮显示。
- **OneBlock 网关**：对外暴露标准的 WebSocket / HTTP 服务（Action Router），让内部 Agent 或外部工具都能通过统一协议读取或修改项目。
- **外部编译器调度（Phase 4）**：当未来需要把项目导出为 C++ / Rust / MinGW 原生 `.exe` 时，由 Rust 后端拉起本地编译工具链完成构建。

### 2. TurboWarp（TypeScript / JS 前端）= 熟悉的舞台与积木

前端保留完整的 TurboWarp 核心家族，不做破坏性重写：

- **`scratch-gui`**：提供完整的角色列表、声音面板、扩展库界面等业务组件，嵌入到我们的 VS Code 多面板布局中。
- **`scratch-blocks`**：Scratch 专属的积木工作区（注意：它基于 2016–2018 年的 Blockly 垂直分支，API 和现代 Blockly v9/v10 完全不同）。
- **`scratch-vm`**：负责积木解释执行、角色状态调度、克隆体、变量广播和扩展加载。
- **`scratch-paint`**：基于 Paper.js 的矢量/位图造型编辑器（未来也会接入 AI 矢量辅助能力）。
- **`scratch-render`**：基于 WebGL 的高性能舞台渲染器。

---

## 这种“前 JS 后 Rust”拆分带来的双赢

1. **极致的运行速度**：耗时的 DSL 解析、大项目 Diff 计算、本地文件监听、Git 操作全在 Rust 线程里跑，前端永远丝滑，不会因为 AI 改了几百行代码就让积木拖不动。
2. **100% 的 `.sb3` 与扩展兼容性**：因为真正跑积木的依然是原汁原味的 `scratch-vm`，渲染舞台的依然是 `scratch-render`，所以：
   - 任何现有的 `.sb3` 作品打开就能跑，物理碰撞、计时器、克隆体行为零偏差；
   - TurboWarp 生态里成百上千个现有积木扩展不需要重写，开箱即用。

---

## 下一步阅读

- 想看前端怎么 1:1 做出 VS Code 的样子：[VS Code UI 复刻指南](/dev/ui-replication)
- 想了解 AI 为什么看不懂 `project.json` 以及怎么解决：[Scratch-IR DSL 设计](/dev/scratch-ir-dsl)
- 想了解 `.sb3` 怎么拆成 Git 文件夹：[Git 目录拆解方案](/dev/git-deconstruction)
