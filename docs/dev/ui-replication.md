# VS Code 界面复刻规范

本文档规定 AgentWarp Phase 1 的桌面界面结构、组件选型、设计令牌映射以及视觉与交互验收标准。

## 组件选型原则

采用成熟的布局库、官方图标集与统一设计变量，可以在复刻 VS Code 操作体验的同时显著降低样式维护成本。

在早期的界面原型中，大量手写的 Flexbox 与 `position: absolute` 样式导致拖拽分割线卡顿、小窗口面板裁切以及深浅色主题切换遗漏。新架构明确禁止手写复杂停靠布局，并规定以下基础依赖：

| 类别 | 指定方案 | 选用理由 | 禁止做法 |
| --- | --- | --- | --- |
| 停靠与多标签布局 | `dockview` | 原生支持标签页拖拽、分屏、面板停靠与布局序列化保存 | 手写嵌套拖拽与 DOM 位置计算 |
| 分割面板缩放 | `allotment` | 提供轻量、平滑的水平/垂直分隔栏与最小/最大尺寸约束 | 手写 `mousemove` 监听调整宽高 |
| 界面图标集 | `@vscode/codicons` | 与 VS Code 像素级一致的矢量图标体系，自动继承文字色值 | 混用多套风格不一的第三方图标 |
| 颜色与尺寸规范 | `--vscode-*` CSS 变量 | 语义化令牌解耦组件结构与主题外观，支持浅色/深色一键切换 | 在组件样式中硬编码 `#1e1e1e` 等色值 |

## 核心工作台布局

清晰的空间分区可以让用户在编辑积木、观察舞台、查看文件与使用 AI 协助时保持稳定的视觉锚点。

```text
+-------------------------------------------------------------------------------+
| 标题栏 (Title Bar): 菜单、工作区标题、命令搜索入口、窗口控制按钮                |
+----+--------------------+-----------------------------------+-----------------+
| 活 | 主侧边栏            | 主编辑器区域 (Editor Group)        | 辅助侧边栏       |
| 动 | (Primary Sidebar)  | [标签1] [标签2] [舞台面板]          | (Secondary)     |
| 栏 | - 资源管理器        | +-------------------------------+ |                 |
|    | - 搜索             | | scratch-blocks / scratch-paint| | AI Agent 对话   |
|    | - 源代码管理        | | 或 欢迎仪表盘 / Diff 预览视图  | | (Phase 3 启用)  |
|    | - 扩展与插件        | +-------------------------------+ |                 |
|    +--------------------+-----------------------------------+                 |
|    | 底部面板 (Panel): 输出日志 / 问题检查 / Diff 变更列表 / 终端输出            |
+----+--------------------------------------------------------------------------+
| 状态栏 (Status Bar): Git 分支、当前角色、保存状态、模型/协议连接状态            |
+-------------------------------------------------------------------------------+
```

## 八大 VS Code 区域与扩展面板规范

逐一明确每个区域的功能边界与默认状态，可以确保 Phase 1 交付的界面在不同开发人员之间保持高度一致。

| 区域 | 职责说明 | 默认尺寸 / 行为约束 | 关键内容与交互 |
| --- | --- | --- | --- |
| 标题栏（Title Bar） | 展示当前项目名称并承载全局快捷操作 | 高度 `35px`，支持窗口拖拽与双击最大化 | 应用菜单、居中命令搜索框、右侧布局开关图标 |
| 活动栏（Activity Bar） | 提供主侧边栏视图的快速切换入口 | 宽度 `48px`，固定在最左侧 | 资源管理器、全局搜索、源代码管理、扩展、设置（全部使用 `codicon`） |
| 主侧边栏（Primary Sidebar） | 展示当前项目的文件树、检索结果与 Git 变更 | 默认宽 `260px`，最小 `170px`，支持 `Cmd/Ctrl+B` 折叠 | 解构目录树、`sprites/<Name>/` 快捷定位、未提交变更徽标 |
| 编辑器区域（Editor Group） | 承载核心积木编辑、造型绘制与对比视图 | 自适应剩余空间，由 `dockview` 管理 | 多标签页、左右分屏、`scratch-blocks`、`scratch-paint`、代码/DSL 只读视图 |
| 辅助侧边栏（Secondary Sidebar） | 预留给 AI Agent 对话与审批面板 | 默认折叠（Phase 1 不加载 AI 逻辑），Phase 3 默认宽 `320px` | 右侧独立容器，不遮挡主编辑器或舞台画面 |
| 底部面板（Panel） | 集中展示非阻塞式系统反馈与校验结果 | 默认折叠，展开高度 `200px` | Opcode 白名单报错、转换日志、Git 操作输出 |
| 状态栏（Status Bar） | 在底部持续反馈全局上下文状态 | 高度 `22px`，背景跟随主题语义令牌 | 当前 Git 分支、未保存指示、错误/警告计数、坐标或帧率提示 |
| 命令面板（Command Palette） | 提供纯键盘驱动的全局指令检索 | 居中浮层，宽度 `600px`，`Cmd/Ctrl+Shift+P` 唤起 | 打开项目、切换主题、重置布局、运行/停止舞台 |

### 可停靠舞台面板（Dockable Stage Panel）

将 Scratch 舞台封装为可停靠面板，可以让用户根据当前任务自由调整画面位置或临时最大化预览。

- 舞台面板支持在编辑器区域右侧分屏停靠、移动至底部面板或切换为独立浮动区域。
- 顶部工具条保留简洁的绿旗启动、停止、全屏与尺寸模式切换按钮，外观统一遵循 `--vscode-*` 令牌。
- 面板大小变化时，前端通知 `scratch-render` 按容器比例重算 WebGL 画布尺寸，避免拉伸或模糊。

### 欢迎仪表盘（Welcome Dashboard）

欢迎仪表盘用于在未打开具体项目时提供清晰入口，帮助用户快速开始创作或继续已有工作。

- **新建项目**：提供空白 Scratch 项目、基础小游戏模板以及标准 Git 解构目录模板。
- **打开入口**：支持直接打开本地 `.sb3` 文件、打开本地 Git 文件夹或克隆远程仓库。
- **最近项目**：按时间倒序展示最近打开的本地 `.sb3` 与 Git 项目，标注路径与类型图标。

## 主题与 `--vscode-*` 令牌映射

通过语义化 CSS 变量管理外观，可以确保所有自定义组件与 `dockview` 容器在深色与浅色主题下保持一致的对比度。

以下示例展示了核心主题变量的定义方式与组件引用规范：

```css
/* 深色主题语义令牌示例 */
:root[data-theme="dark"] {
  --vscode-editor-background: #1e1e1e;
  --vscode-editor-foreground: #d4d4d4;
  --vscode-sideBar-background: #252526;
  --vscode-activityBar-background: #333333;
  --vscode-statusBar-background: #007acc;
  --vscode-statusBar-foreground: #ffffff;
  --vscode-panel-border: #3c3c3c;
  --vscode-focusBorder: #007fd4;
  --vscode-list-hoverBackground: #2a2d2e;
}

/* 浅色主题语义令牌示例 */
:root[data-theme="light"] {
  --vscode-editor-background: #ffffff;
  --vscode-editor-foreground: #333333;
  --vscode-sideBar-background: #f3f3f3;
  --vscode-activityBar-background: #2c2c2c;
  --vscode-statusBar-background: #007acc;
  --vscode-statusBar-foreground: #ffffff;
  --vscode-panel-border: #e5e5e5;
  --vscode-focusBorder: #0090f1;
  --vscode-list-hoverBackground: #e8e8e8;
}

/* 组件样式仅引用语义令牌，不硬编码颜色值 */
.aw-status-bar {
  height: 22px;
  background-color: var(--vscode-statusBar-background);
  color: var(--vscode-statusBar-foreground);
  border-top: 1px solid var(--vscode-panel-border);
}
```

### 第三方组件桥接规则

- 对 `dockview` 的标签栏、背景与分割线样式，统一通过覆写其 `--dv-*` 变量并指向 `--vscode-*` 令牌完成适配。
- 对 `scratch-blocks` 周边工具栏与积木分类抽屉容器，优先映射 `--vscode-*` 背景和边框色，避免在积木区外围出现突兀的纯白色块。
- 图标尺寸默认使用 `16px`，活动栏主图标使用 `24px`，均通过 `@vscode/codicons` 类名（如 `codicon codicon-files`）引入。

## Phase 1 视觉与交互验收清单

在进入 Phase 2 开发前，开发与测试人员需逐项核对以下条件并确保全部通过：

### 布局与交互
- [ ] 8 个 VS Code 核心区域均已就绪，可通过快捷键或按钮正常切换显示与隐藏。
- [ ] 使用 `dockview` 可流畅拖拽标签页完成左右分屏，并支持将舞台面板停靠到不同区域。
- [ ] 窗口缩放至 `1024x700` 时，侧边栏、编辑器与底部面板无溢出或文字严重截断。
- [ ] 命令面板可通过 `Cmd/Ctrl+Shift+P` 打开并支持键盘上下选择与回车执行。
- [ ] 重启应用后，上次关闭时的面板折叠状态、侧边栏宽度与主题偏好能够自动恢复。

### 主题与图标
- [ ] 代码审查中无组件级硬编码十六进制色值，所有颜色均可随浅色/深色主题切换实时生效。
- [ ] 所有导航、操作与状态栏图标均来自 `@vscode/codicons`，在 Retina 屏与标准屏下均保持清晰锐利。

### 核心兼容性
- [ ] 欢迎仪表盘可正常打开最近项目、新建模板与导入本地 `.sb3` 文件。
- [ ] `scratch-blocks`、`scratch-paint` 与 `scratch-render` 嵌入后，积木拖拽、造型编辑与舞台绿旗运行无异常报错。
- [ ] 界面与主工程中未混入任何 Phase 3 AI 对话框或大模型网络请求代码。

## 下一步阅读

- 了解整体前后端分工：[系统架构总览](/dev/architecture)
- 查看 Phase 2 项目拆解与可视化对比：[Git 目录解构与可视化对比](/dev/git-deconstruction)
