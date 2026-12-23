# 工作台布局、皮肤与专注模式

AgentWarp 采用原生 VS Code 风格的多区域工作台布局，将积木画布、文本 DSL 编辑器、舞台预览、AI 对话与调试面板整合在同一窗口中。你可以按任务自由调整各面板尺寸、切换界面皮肤，或一键进入接近经典 Scratch 的专注模式。

## 工作台八大区域与默认尺寸

主窗口由 8 个固定职责的布局区域组成，并辅以可唤起的居中命令面板。

| 区域名称 | 默认尺寸 | 位置 | 核心功能 |
| :--- | :--- | :--- | :--- |
| 标题栏（Title Bar） | 高度 `35px` | 顶部 | 显示项目名、当前 Git 分支、布局切换入口与窗口控制按钮 |
| 活动栏（Activity Bar） | 宽度 `48px` | 最左侧 | 在资源管理器、搜索、Git 版本控制、扩展与 AI 矢量工坊视图间切换 |
| 主侧边栏（Primary Sidebar） | 宽度 `260px` | 左侧 | 显示项目目录树、角色列表、`assets/` 资源清单与 Git 变更文件 |
| 多标签编辑器组（Editor Group） | 弹性宽度 | 中央 | 以标签页打开积木画布、`code.scratchdsl`、`sprite.json` 与造型/声音编辑器，支持分屏 |
| 可停靠舞台预览（Dockable Stage Preview） | 弹性/可拖拽 | 中央右侧或底部停靠区 | 运行 Scratch 项目、切换全屏、显示角色坐标与变量监控器 |
| 辅助 AI 侧边栏（Secondary AI Sidebar） | 宽度 `320px` | 右侧 | 承载 AI Agent 对话、上下文芯片、思考强度切换与审批变更卡片 |
| 底部面板（Bottom Panel） | 高度 `200px` | 下方 | 包含 `问题（Problems）`、`输出（Output）` 等诊断与日志标签页 |
| 状态栏（Status Bar） | 高度 `22px` | 最底部 | 显示 Git 分支、Ghost Blocks 开关、当前激活模型、DSL 同步状态与专注模式按钮 |

此外，按下 `Ctrl+Shift+P`（macOS：`Cmd+Shift+P`）可打开居中悬浮的 **命令面板（Command Palette）**，默认宽度为 `600px`，支持模糊检索全部工作台命令、布局操作与模型配置项。

如需了解工作台组件 Token 与 CSS 变量规范，请参阅 [UI 与主题设计](/dev/ui-and-theming)。

## 自定义布局（Customize Layout）弹层

点击标题栏右侧的布局图标可打开 **自定义布局** 弹层，在不中断当前编辑的情况下快速重组工作区。

你可以控制以下开关与停靠位置：

- **主侧边栏**：显示/隐藏，或切换在左侧 / 右侧停靠。
- **辅助 AI 侧边栏**：显示/隐藏，方便在纯手写创作时腾出横向画布空间。
- **底部面板**：显示/隐藏，或调整 `问题（Problems）`、`输出（Output）` 的展开高度。
- **舞台预览位置**：在 `右侧停靠`、`悬浮窗口` 或 `紧凑栏` 之间切换。
- **编辑器分屏**：将当前标签页向右拆分，常用于左侧显示积木画布、右侧同步查看 `code.scratchdsl`。

所有边界分隔线均支持鼠标拖拽调整，工作台会自动将你的偏好保存在本地用户配置中。

## 悬浮设置窗口（Settings Modal）

设置窗口以居中悬浮模态框形式打开，便于快速检索配置项而不会遮挡或销毁当前积木画布状态。

### 打开方式

- 使用快捷键 `Ctrl+,`（macOS：`Cmd+,`）。
- 在命令面板（`Ctrl+Shift+P` / `Cmd+Shift+P`）中输入 `Settings` 并回车。
- 点击活动栏底部的齿轮图标，选择 `设置（Settings）`。

### 作用域标签页

设置窗口顶部提供两个作用域标签页和实时搜索栏：

| 标签页 | 作用范围 | 典型配置项 |
| :--- | :--- | :--- |
| `User`（用户） | 跨所有项目生效的全局偏好 | 主题皮肤、字体大小、Ghost Blocks 防抖延迟、默认 AI 模型角色 |
| `Workspace`（工作区） | 仅对当前项目目录生效，写入工作区设置 | 当前项目的 DSL 校验严格度、舞台默认帧率、自定义扩展白名单 |

在搜索栏输入关键词（如 `ghost`、`theme`、`dsl`、`stage` 或 `model`）即可过滤出对应选项。修改 `Workspace` 作用域设置时，请注意避免将任何个人 API Key 写入项目文件；密钥管理机制请参阅 [配置 AI 模型](/guide/model-setup)。

## 一键专注模式（One-Click Focus Mode）

当你只需要像使用经典 Scratch 一样专注拖拽积木与测试舞台时，可以启用一键专注模式。

开启专注模式后，工作台会同时执行以下精简操作：

1. 收起左侧 **活动栏（Activity Bar）** 与 **主侧边栏（Primary Sidebar）**。
2. 收起右侧 **辅助 AI 侧边栏（Secondary AI Sidebar）**。
3. 收起下方 **底部面板（Bottom Panel）**。
4. 将 **积木画布** 与 **舞台预览** 放大至窗口主体，保留标题栏与状态栏的最小恢复入口。

### 启用与退出方式

- 点击状态栏右侧的 `专注模式` 按钮。
- 使用快捷键 `Ctrl+K Z`（macOS：`Cmd+K Z`）。
- 在命令面板中执行 `Toggle Focus Mode`。

再次执行同一操作即可按原有尺寸恢复所有先前展开的面板，不会丢失滚动位置或标签页状态。

## 基于 Token 的皮肤预设

AgentWarp 的界面配色通过语义化设计 Token 驱动，内置三套开箱即用的皮肤预设。切换皮肤不会重启应用，也不影响项目资产与舞台渲染内容。

| 皮肤预设 | 默认状态 | 视觉特征 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `Dark Modern` | 默认启用 | 深灰中性底色、高对比度文字与低眩光分隔线 | 长时间编码、暗光环境、分屏查看 `code.scratchdsl` |
| `Light Modern` | 可选 | 明亮浅色底色与清晰边框层级 | 强光环境、课堂投影与文档截图 |
| `TurboWarp Classic` | 可选 | 贴近经典 Scratch/TurboWarp 的配色与分区观感 | 习惯传统图形化编辑器视觉风格的用户 |

### 切换皮肤步骤

1. 按 `Ctrl+,`（macOS：`Cmd+,`）打开悬浮设置窗口。
2. 确保处于 `User` 标签页，在搜索栏输入 `theme`。
3. 在 `Color Theme` 下拉列表中选择 `Dark Modern`、`Light Modern` 或 `TurboWarp Classic`。
4. 主题会立即应用到标题栏、侧边栏、编辑器标签、状态栏与模态对话框。

> **说明：** 如果同时打开了 `code.scratchdsl` 文本编辑器，语法高亮配色会随所选皮肤 Token 自动同步切换。

## 常用快捷键对照表

下表列出工作台布局、编辑与 AI 辅助的核心快捷键。

| 操作功能 | Windows / Linux | macOS |
| :--- | :--- | :--- |
| 打开命令面板 | `Ctrl+Shift+P` | `Cmd+Shift+P` |
| 打开悬浮设置窗口 | `Ctrl+,` | `Cmd+,` |
| 打开项目或 `.sb3` 文件 | `Ctrl+O` | `Cmd+O` |
| 保存当前文件 / 项目 | `Ctrl+S` | `Cmd+S` |
| 切换主侧边栏显示/隐藏 | `Ctrl+B` | `Cmd+B` |
| 切换底部面板显示/隐藏 | `Ctrl+J` | `Cmd+J` |
| 切换右侧 AI 侧边栏 | `Ctrl+Shift+I` | `Cmd+Shift+I` |
| 向右拆分编辑器（分屏） | `Ctrl+\` | `Cmd+\` |
| 切换一键专注模式 | `Ctrl+K Z` | `Cmd+K Z` |
| 接受 Ghost Blocks 补全 | `Tab` | `Tab` |
| 忽略 Ghost Blocks 补全 | `Esc` | `Esc` |
| 退出舞台全屏模式 | `Esc` | `Esc` |
| 撤销 | `Ctrl+Z` | `Cmd+Z` |
| 重做 | `Ctrl+Y` 或 `Ctrl+Shift+Z` | `Cmd+Shift+Z` |
| 缩放编辑器字号 / 画布 | `Ctrl+=` / `Ctrl+-` | `Cmd+=` / `Cmd+-` |

## 后续步骤

- 熟悉积木画布、变量、造型与声音的基础流程，请参阅 [日常创作：积木、造型、声音与调试](/guide/daily-creation)。
- 启用并配置 AI 补全与对话能力，请参阅 [配置 AI 模型](/guide/model-setup) 与 [AI 编程：Ghost Blocks、分屏 DSL 与对话](/guide/ai-coding)。
