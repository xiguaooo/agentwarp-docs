# 团队协作与开发规范

本文档说明 AgentWarp 的文档先行工作流、源码核实原则、本地构建测试命令以及 Pull Request 评审要求，确保团队协作保持高效与一致。

## Docs-First 工作流

在修改代码或协议之前先更新文档，可以将设计分歧消除在实现之前，并让文档始终反映系统的真实状态。

在 AgentWarp 中，VitePress 文档不是事后补充的说明材料，而是团队共同遵守的工程契约。涉及架构调整、`Scratch-IR` 语法变更、目录布局变动或 `OneBlock` 接口更新时，必须按以下顺序推进：

```text
1. 提交文档 PR         2. 团队评审对齐         3. 实现代码与测试         4. 合并与回归校验
   更新 /dev/ 或          确认边界、错误码         按已确认规范编写           通过 npm test 与
   /oneblock/ 规范        与验收标准              Rust / TS 实现             构建检查
```

### 需要触发 Docs-First 的变更类型

| 变更场景 | 需要先更新的文档 | 评审关注点 |
| --- | --- | --- |
| 新增或调整 Tauri IPC 命令 | [系统架构总览](/dev/architecture) | 输入输出边界、错误码与大文件传递方式 |
| 修改 DSL 语法或白名单规则 | [Scratch-IR 与 DSL 规范](/dev/scratch-ir-dsl) | 双向无损性、往返测试样本与兼容性 |
| 变更解构目录文件命名 | [Git 目录解构与可视化对比](/dev/git-deconstruction) | 确定性序列化与旧项目迁移方案 |
| 调整 AI 审批流或快照机制 | [AI Agent 核心与 Ghost Blocks](/dev/agent-core) | 回滚安全性与断线重连恢复能力 |

## 源码核实原则（禁止凭空推测 API）

针对真实源码核实每一个调用的方法签名，可以避免依赖过期记忆或语言模型幻觉引入隐蔽缺陷。

AgentWarp 的前端积木编辑基于 TurboWarp 的 `scratch-blocks`（2016–2018 年 Blockly 垂直分支），其内部接口、事件名称与 DOM 结构与现代 Blockly v9/v10 存在显著差异。所有贡献者（包括使用 AI 编程助手的开发者）必须遵守以下规则：

1. **以真实源码为准**：引用 `scratch-blocks`、`scratch-vm`、`scratch-gui`、`scratch-paint` 或 `scratch-render` 的类、方法、参数与事件钩子前，必须在对应仓库源码中直接检索确认。
2. **禁止混用现代 Blockly 接口**：不要在文档或代码中假定存在现代 Blockly 的新 API；若确有不确定之处，应在评审备注中明确标注“待核实”，禁止编造签名。
3. **保持最小改动面**：对上游 TurboWarp 分支的定制优先通过封装层、适配器或非侵入式装饰器完成，便于未来同步上游修复。

## 仓库卫生与提交规范

统一的提交说明与目录整洁度有助于快速定位问题、追踪历史决策并自动生成变更记录。

### 提交信息格式

采用简洁的 `<type>(<scope>): <summary>` 格式，说明变更意图而非机械复述文件名：

```text
docs(dev): 完善 Scratch-IR 白名单错误码说明
feat(diff): 支持纯坐标变更的次要提示状态
fix(ghost): 修复切换角色时未取消旧补全请求的问题
test(ir): 增加嵌套自定义积木往返测试样本
```

### 仓库整洁要求

- 不要提交个人编辑器临时配置、未清理的调试日志、本地密钥或未经同意的大型测试 `.sb3` 二进制文件。
- 涉及占位符（如 `` `sprites/<Name>/code.scratchdsl` `` 或 `` `{{ variable }}` ``）的 VitePress 文档，必须使用反引号或代码块包裹，防止 Vue 模板编译器误解析并导致构建失败。
- 文档中的内部链接仅使用有效站点路径：`/guide/...`、`/dev/...` 或 `/oneblock/overview`。

## 本地预览、测试与构建命令

在本地运行完整校验命令，可以在推送前提前发现死链、缺失标题或 VitePress 编译错误。

在文档仓库根目录执行以下标准命令：

```bash
# 1. 安装项目依赖
npm install

# 2. 启动本地实时预览服务器
npm run docs:dev

# 3. 运行文档完整性、内部链接与构建自动化校验
npm test

# 4. 使用 GitHub Pages 同款 base 路径执行生产构建
VITEPRESS_BASE=/agentwarp-docs/ npm run docs:build
```

| 命令 | 执行内容 | 适用时机 |
| --- | --- | --- |
| `npm install` | 安装 VitePress 与 Vue 开发依赖 | 首次克隆仓库或依赖更新后 |
| `npm run docs:dev` | 启动带热重载的本地预览服务 | 编写或排版文档期间 |
| `npm test` | 校验文档清单、一级标题、内部链接与默认构建产物 | 每次提交 PR 前必跑 |
| `VITEPRESS_BASE=/agentwarp-docs/ npm run docs:build` | 模拟 GitHub Pages 子路径部署构建 | 调整导航、图标或静态资源路径后 |

## Pull Request 评审清单

提交 Pull Request 前，请作者对照以下项目逐一自检；评审人也将依据此清单进行核查：

### 内容与准确性
- [ ] 如涉及架构、目录结构或协议变更，已同步更新对应 `/dev/` 或 `/oneblock/` 文档。
- [ ] 所有涉及 `scratch-blocks`、`scratch-vm` 等上游模块的方法与字段均已在真实源码中核实。
- [ ] 语气保持冷静、清晰、专业，每个主要章节开头均用一句话交代该模块或决策的作用。

### 格式与构建
- [ ] 每篇文档以单一一级标题（`# 标题`）开头，未使用表情符号或多余的口语化表述。
- [ ] 正文中的 `<Name>`、`{{ }}` 等占位符均已使用反引号或代码块正确转义。
- [ ] 所有内部链接均为有效的 `/guide/...`、`/dev/...` 或 `/oneblock/overview` 路径。
- [ ] 本地运行 `npm test` 与 `VITEPRESS_BASE=/agentwarp-docs/ npm run docs:build` 全部通过。

### 常见构建问题排查

| 报错现象 | 常见原因 | 处理方式 |
| --- | --- | --- |
| Vue 编译提示标签未闭合 | 正文中直接写了 `<Name>` 等未转义尖括号 | 用反引号包裹或移入代码块 |
| 链接检查提示无效路径 | 写了不存在的路由或带了错误前缀 | 对照 `docs/` 目录改为合法路径 |
| 子路径下静态资源 404 | 未验证 GitHub Pages `base` 配置 | 使用 `VITEPRESS_BASE=/agentwarp-docs/ npm run docs:build` 复现检查 |

## 推荐阅读顺序

新加入团队的开发者可以按以下顺序通读开发指南，以快速建立对整体系统的完整认识：

1. [开发路线图](/dev/roadmap) — 了解阶段规划、物理隔离背景与不重写 VM 的原因
2. [系统架构总览](/dev/architecture) — 掌握 Tauri/Rust 与 TurboWarp 的职责边界
3. [VS Code 界面复刻规范](/dev/ui-replication) — 查看 8 个核心区域与主题令牌规则
4. [Scratch-IR 与 DSL 规范](/dev/scratch-ir-dsl) — 理解双向无损转换与 Opcode 白名单
5. [Git 目录解构与可视化对比](/dev/git-deconstruction) — 熟悉解构布局、确定性保存与网络适配
6. [AI Agent 核心与 Ghost Blocks](/dev/agent-core) — 了解 `TinadecCoreLite` 与幽灵积木通道
7. [插件安全边界与编译器规划](/dev/plugin-and-compiler) — 区分 IDE 插件与积木扩展并了解 Phase 4 策略
