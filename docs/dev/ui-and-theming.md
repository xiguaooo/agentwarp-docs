# UI 骨架、Token 皮肤与原版源码改造点

本文档记录 AgentWarp 界面层的关键架构决策：**以 VS Code 布局作为唯一原生骨架，以 CSS Token 作为皮肤切换机制**。所有前端改造直接落地于上游 `turbowarp-gui` 源码树，严禁在构建阶段注入字符串替换补丁或并存两套互斥 DOM 骨架。

## 1. 架构决策

- **单一原生骨架**：无论处于何种主题，顶层活动栏、侧边栏、主编辑区（积木/造型/声音/DSL）、右侧舞台与辅助栏、底部面板与状态栏均由同一套 VS Code 风格布局渲染。
- **Token 驱动皮肤**：视觉差异（深浅对比度、边框强调、卡片圆角、积木画布底色）全部由 `--vscode-*`、`--aw-*` 与 `--dv-*` 变量控制，支持三套内置预设：
  - `Dark Modern`（默认）：低眩光深灰蓝工作台，突出高饱和积木色块与代码对比度。
  - `Light Modern`：高可读浅色工作台，适用于强光教室与文档截图场景。
  - `TurboWarp Classic`：在保持 VS Code 骨架不变的前提下，将表面、强调色与积木区底色映射为经典 TurboWarp 配色。
- **Focus Mode（专注模式）**：一键隐藏活动栏、主侧边栏、辅助栏与底部面板，仅保留精简顶部栏与全屏积木/舞台分栏，状态不破坏用户原有停靠布局。

## 2. 上游 `turbowarp-gui` 精确改造点

在 `feat/agentwarp-ui` 分支上，改造严格收敛至以下目录与文件：

| 源码路径 | 原版职责 | AgentWarp 改造内容 |
| --- | --- | --- |
| `src/lib/themes/` | 主题枚举、accent 与 blocks 配色表 | 新增 `agentwarp-skin` Token 定义与三套预设（`dark-modern`、`light-modern`、`turbowarp-classic`）；将 `gui` 主题变量桥接至 `--vscode-*` / `--aw-*` 根样式 |
| `src/components/menu-bar/` | 顶部菜单栏（文件/编辑/教程/分享） | 精简并重构为 34px 统一顶部标题栏（Title Bar）：集成项目名、全局命令触发、布局自定义浮层按钮、Focus Mode 开关与窗口控制区 |
| `src/components/gui/gui.jsx` | 顶层工作台渲染容器 | 用 `dockview` 替换原版固定三栏 Tab 容器；用 `allotment` 托管主工作区与舞台/角色区弹性分割；挂载活动栏、底部面板、状态栏与浮动设置模态框 |
| `src/containers/blocks.jsx` | `scratch-blocks` 工作区生命周期与 VM 绑定 | 注入 `.blocklyGhostGroup` SVG 覆盖层；挂载 Block-LSP 符号采集钩子；连接 Capture 阶段 `Tab`/`Esc` 按键拦截；暴露主题 Token 变更时的积木重绘通知 |

## 3. 第三方 UI 库职责分工

| 组件库 | 唯一职责 | 严禁用途 |
| --- | --- | --- |
| `dockview` | 多面板停靠、标签页拖拽、分屏、最大化与布局 JSON 序列化 | 禁止用于渲染顶层标题栏、活动栏与状态栏 |
| `allotment` | 面板间零抖动像素级拖拽分割线与最小/最大宽度约束 | 禁止嵌套替代 `dockview` 标签组 |
| `@vscode/codicons` | 全局统一线性图标字形（活动栏、工具栏、状态栏、Git 图节点） | 禁止混用 Emoji 或多套风格冲突的 SVG 图标库 |

## 4. 八大区域精确像素尺寸规范

| 编号 | 区域名称 | 尺寸约束（px） | 交互/折叠规则 |
| --- | --- | --- | --- |
| 1 | 顶部标题栏（Title Bar） | 高 `34px`（固定） | 包含菜单、项目状态、Focus Mode 与布局按钮 |
| 2 | 活动栏（Activity Bar） | 宽 `48px`（固定） | 切换资源管理器、Git、AI/扩展、模型与插件视图；Focus Mode 隐藏 |
| 3 | 主侧边栏（Primary Side Bar） | 默认 `260px`，最小 `180px`，最大 `480px` | 可拖拽调整并完全折叠 |
| 4 | 主编辑区（Editor Group / `dockview`） | 弹性 `1fr`，最小 `420px` | 承载 Blocks、Costumes、Sounds、DSL 与 Visual Diff 标签 |
| 5 | 右侧舞台与角色栏（Stage & Sprites） | 默认 `480px`（含 4:3 舞台），最小 `300px` | 支持 16:9 宽屏舞台自适应与切换至右侧辅助栏停靠 |
| 6 | 辅助侧边栏（Secondary Side Bar） | 默认 `340px`，最小 `260px`，最大 `520px` | 默认承载 Agent 对话、审批卡片与 Stage Use 实时预览 |
| 7 | 底部面板（Panel） | 默认 `220px`，最小 `120px`，最大 `55vh` | 承载控制台、IR 诊断、2-Tick Dry-Run 输出与任务日志 |
| 8 | 状态栏（Status Bar） | 高 `24px`（固定） | 显示分支名、Liunium 状态、IR 诊断计数、皮肤预设与编码/LF 标记 |

## 5. 核心 CSS Token 与 `--dv-*` 映射表

以下列出 24 个核心 `--vscode-*` / `--aw-*` 语义 Token 及其在三套皮肤预设中的基准值：

| Token | 语义用途 | `Dark Modern` | `Light Modern` | `TurboWarp Classic` |
| --- | --- | --- | --- | --- |
| `--vscode-editor-background` | 主编辑区底色 | `#1f1f1f` | `#ffffff` | `#f9f9f9` |
| `--vscode-editor-foreground` | 主文本前景色 | `#cccccc` | `#3b3b3b` | `#575e75` |
| `--vscode-sideBar-background` | 侧边栏背景 | `#181818` | `#f8f8f8` | `#e9eef2` |
| `--vscode-sideBarTitle-foreground` | 侧边栏标题文字 | `#bbbbbb` | `#3b3b3b` | `#4c4f5a` |
| `--vscode-activityBar-background` | 活动栏背景 | `#181818` | `#f8f8f8` | `#4c97ff` |
| `--vscode-activityBar-activeBorder` | 活动栏激活指示线 | `#0078d4` | `#005fb8` | `#ffffff` |
| `--vscode-titleBar-activeBackground` | 顶部标题栏背景 | `#181818` | `#f8f8f8` | `#ff4c4c` |
| `--vscode-statusBar-background` | 状态栏背景 | `#181818` | `#f8f8f8` | `#ff4c4c` |
| `--vscode-statusBar-foreground` | 状态栏文字 | `#cccccc` | `#3b3b3b` | `#ffffff` |
| `--vscode-panel-background` | 底部面板背景 | `#181818` | `#f8f8f8` | `#f2f2f2` |
| `--vscode-panel-border` | 面板分割边框 | `#2b2b2b` | `#e5e5e5` | `#d9d9d9` |
| `--vscode-tab-activeBackground` | 激活标签页背景 | `#1f1f1f` | `#ffffff` | `#ffffff` |
| `--vscode-tab-inactiveBackground` | 未激活标签页背景 | `#181818` | `#f8f8f8` | `#e5f0ff` |
| `--vscode-input-background` | 输入框背景 | `#313131` | `#ffffff` | `#ffffff` |
| `--vscode-input-border` | 输入框边框 | `#3c3c3c` | `#cecece` | `#d9d9d9` |
| `--vscode-focusBorder` | 聚焦高亮描边 | `#0078d4` | `#005fb8` | `#4c97ff` |
| `--vscode-button-background` | 主按钮背景 | `#0078d4` | `#005fb8` | `#4c97ff` |
| `--vscode-button-foreground` | 主按钮文字 | `#ffffff` | `#ffffff` | `#ffffff` |
| `--vscode-list-hoverBackground` | 列表悬停背景 | `#2a2d2e` | `#f2f2f2` | `#e5f0ff` |
| `--vscode-badge-background` | 计数角标背景 | `#616161` | `#cccccc` | `#ff8c1a` |
| `--aw-block-canvas-bg` | 积木画布底色 | `#1e1e1e` | `#f9f9f9` | `#f9f9f9` |
| `--aw-ghost-block-opacity` | Ghost Block 透明度 | `0.48` | `0.52` | `0.50` |
| `--aw-diff-added` | Visual Diff 新增色 | `#2ea043` | `#1a7f37` | `#2ea043` |
| `--aw-diff-removed` | Visual Diff 删除色 | `#f85149` | `#cf222e` | `#cf222e` |
| `--aw-diff-modified` | Visual Diff 修改色 | `#d29922` | `#9a6700` | `#d29922` |

### `--dv-*`（`dockview`）映射规则

| `dockview` 变量 | 映射来源 |
| --- | --- |
| `--dv-background-color` | `var(--vscode-editor-background)` |
| `--dv-group-view-background-color` | `var(--vscode-editor-background)` |
| `--dv-tabs-and-actions-container-background-color` | `var(--vscode-tab-inactiveBackground)` |
| `--dv-activegroup-visiblepanel-tab-background-color` | `var(--vscode-tab-activeBackground)` |
| `--dv-activegroup-hiddenpanel-tab-background-color` | `var(--vscode-tab-inactiveBackground)` |
| `--dv-separator-border` | `var(--vscode-panel-border)` |
| `--dv-drag-over-background-color` | `color-mix(in srgb, var(--vscode-focusBorder) 20%, transparent)` |
| `--dv-paneview-header-border-color` | `var(--vscode-panel-border)` |

## 6. 布局持久化 JSON Schema

工作台布局状态保存于应用配置目录 `layout.state.json`，启动时校验 `schemaVersion`；版本不匹配时安全回退至默认预设并保留旧文件备份。

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "AgentWarpLayoutState",
  "type": "object",
  "required": ["schemaVersion", "skin", "focusMode", "regions", "dockview"],
  "properties": {
    "schemaVersion": { "type": "integer", "const": 1 },
    "skin": {
      "type": "string",
      "enum": ["dark-modern", "light-modern", "turbowarp-classic"]
    },
    "focusMode": { "type": "boolean" },
    "regions": {
      "type": "object",
      "required": ["primarySidebar", "secondarySidebar", "bottomPanel", "stageDock"],
      "properties": {
        "primarySidebar": {
          "type": "object",
          "required": ["visible", "widthPx", "activeView"],
          "properties": {
            "visible": { "type": "boolean" },
            "widthPx": { "type": "integer", "minimum": 180, "maximum": 480 },
            "activeView": { "type": "string" }
          }
        },
        "secondarySidebar": {
          "type": "object",
          "required": ["visible", "widthPx"],
          "properties": {
            "visible": { "type": "boolean" },
            "widthPx": { "type": "integer", "minimum": 260, "maximum": 520 }
          }
        },
        "bottomPanel": {
          "type": "object",
          "required": ["visible", "heightPx", "activeTab"],
          "properties": {
            "visible": { "type": "boolean" },
            "heightPx": { "type": "integer", "minimum": 120 },
            "activeTab": { "type": "string" }
          }
        },
        "stageDock": {
          "type": "string",
          "enum": ["right", "top-right", "floating"]
        }
      }
    },
    "dockview": { "type": "object" }
  }
}
```

## 7. 浮动设置模态框与 Customize Layout 浮层规范

- **浮动设置模态框（Settings Modal）**
  - 居中模态窗口，宽 `min(920px, 88vw)`、高 `min(680px, 82vh)`，`Esc` 或点击遮罩关闭。
  - 左侧固定 `200px` 分类树（外观与皮肤、编辑器与积木、模型与端侧、Git 与代理、插件与沙箱、快捷键），右侧提供搜索框与即时生效控件。
  - 修改皮肤立即写入根 `:root[data-aw-skin]` 属性，零页面刷新。
- **自定义布局浮层（Customize Layout Popover）**
  - 锚定于顶部标题栏右侧布局图标下方，宽 `280px`。
  - 提供单选/开关项：主侧边栏、辅助侧边栏、底部面板、舞台位置、Focus Mode 与“重置为默认布局”。
  - 点击任意选项即时更新 `allotment` 尺寸与可见性，并在 `300ms` 防抖后持久化至 `layout.state.json`。
