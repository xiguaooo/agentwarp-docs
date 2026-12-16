# 团队协作与开发规范（Contributing）

> 欢迎加入 AgentWarp 开发！为了不再重蹈“代码越改越乱”的覆辙，所有成员必须遵守下面这几条简单但硬核的规矩。

## 团队第一铁律：先改文档，再改代码（Docs-First PR）

在 AgentWarp，文档不是事后补的“面子工程”，而是**工程契约**。

无论你要新增一个核心模块、调整 `Scratch-IR` 语法、还是修改 `OneBlock` 的 WebSocket 字段：
1. **第一步永远是先改 VitePress 文档**（`/dev/...` 或 `/oneblock/...`），把“为什么要改、接口长什么样、边界在哪里”写清楚；
2. 发起 PR 或在团队内对齐这份文档；
3. 文档确认无误后，再动手写对应的 Rust / TypeScript 代码。

这样做看似多了一步，实际上能省掉 80% 的返工和“我以为你那个接口是这样”的扯皮。

---

## 事实核查铁律：绝不凭空瞎编 TurboWarp / Blockly API

AI 时代写代码最容易踩的一个大坑就是：**让大模型帮忙写 `scratch-blocks` 代码，结果它给你生成了一堆现代 Blockly v9/v10 的 API**——一运行全报错 `is not a function`。

请所有开发者（以及你使用的 AI 编程助手）死守这条规矩：
- **`scratch-blocks` 是基于 2016–2018 年 Blockly 垂直分支魔改的**，它和如今的最新版 Blockly 差异巨大！
- 任何时候引用 `scratch-blocks`、`scratch-vm`、`scratch-gui` 或 `scratch-paint` 的方法名、事件钩子、字段结构，**必须先去真实源码文件里核实一遍存在且签名正确**，严禁靠记忆或大模型脑补 API。

---

## 本地文档预览与测试命令

在提交文档或代码改动前，请在项目根目录运行以下命令确认无报错：

```bash
# 1. 安装依赖
npm install

# 2. 启动本地 VitePress 文档实时预览
npm run docs:dev

# 3. 运行项目测试与校验脚本
npm test
```

### 写 VitePress 文档的防坑小贴士

VitePress 底层使用 Vue 编译器解析 Markdown。如果你在正文里直接写尖括号占位符或双花括号，Vue 会误以为是组件或模板语法导致构建报错！

- **错误写法**：`sprites/<Name>/code.scratchdsl` 或 `{{ variable }}`（没加反引号，可能触发 Vue 编译报错）
- **正确写法**：用反引号包裹起来，写成 `` `sprites/<Name>/code.scratchdsl` `` 或 `` `{{ variable }}` ``，或者放进代码块里。

---

## 推荐阅读顺序

如果你是刚进项目的新同学，建议按这个顺序把 `/dev/` 下的文档过一遍（半小时就能全部摸透）：
1. [开发路线图](/dev/roadmap) — 搞清分哪几步走、为什么不重写 VM
2. [系统架构总览](/dev/architecture) — 看懂 Rust 后端和 TurboWarp 前端的分工
3. [VS Code UI 复刻指南](/dev/ui-replication) — 了解 Phase 1 界面怎么搭
4. [Scratch-IR DSL 设计](/dev/scratch-ir-dsl) — 看懂积木和 Python 风格文本怎么无损互转
5. [Git 目录拆解与 Visual Block Diff](/dev/git-deconstruction) — 了解文件结构和确定性保存
6. [AI Agent 核心与 Ghost Blocks](/dev/agent-core) — 搞懂 `TinadecCoreLite` 和幽灵积木原理
7. [插件体系与编译器路线](/dev/plugin-and-compiler) — 分清 IDE 插件与积木扩展
