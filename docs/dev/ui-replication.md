# VS Code UI 复刻指南（UI Replication）

> Phase 1 的唯一目标就是把界面做到和 VS Code 一样顺手、专业。**别自己手撸分栏拖拽 CSS，也别自己画几百个图标。**

## 两条省命铁律

### 1. 用成熟布局库，绝不手写分栏 CSS

很多人一开始会觉得：“不就是左边一个栏、中间一个编辑器、右边一个聊天框吗，写几个 `flex` + `onMouseDown` 拖拽条不就完了？”

**千万别这么干。** 真正写起来你会发现：
- 多标签页拖拽换位置、拖出来变成左右分屏（Split View）；
- 面板折叠后怎么记住原来的宽度、窗口缩放时怎么按比例自适应；
- 多个面板互相挤占时的最小宽度限制……

自己手写这些逻辑很快就会变成维护噩梦。我们直接采用经过实战检验的桌面布局库：
- **`dockview`**（首选，自带完整的 VS Code 风格标签页、分屏拖拽、面板停靠和序列化保存状态）或 **`allotment`**（轻量级分栏容器，适合嵌套固定区域的分割）。

### 2. 复用官方图标与 CSS 主题变量

想让界面看起来“味儿对了”，细节必须对齐 VS Code：
- **图标库**：直接安装官方的 **`@vscode/codicons`**，文件树、Git 分支、加号、关闭按钮、设置齿轮全用现成的 Codicon，线条粗细和对齐方式与 VS Code 完全一致。
- **主题 Token**：全站 CSS 颜色一律使用 VS Code 标准的 `--vscode-*` 变量体系，例如：
  - `--vscode-editor-background`（主编辑区背景）
  - `--vscode-sideBar-background`（侧边栏背景）
  - `--vscode-activityBar-background`（最左侧活动栏背景）
  - `--vscode-panel-background`（底部面板背景）
  - `--vscode-statusBar-background`（底部状态栏背景）
  - `--vscode-focusBorder`（焦点高亮边框）

这样不仅外观 100% 还原，未来支持亮色主题、高对比度主题或者用户自定义配色时，改一套 Token 就能全盘换肤。

---

## VS Code 区域复刻完整清单

开发 Phase 1 时，对照下面这 **8 个核心区域** 逐一打勾验收：

| 区域 | 英文名称 | 在 AgentWarp 里的职责 | 关键实现要点 |
| :--- | :--- | :--- | :--- |
| **1. 顶部菜单栏** | Menu Bar | 文件（新建/打开 `.sb3` 或 Git 文件夹）、编辑、视图、运行、帮助 | 与桌面端自定义标题栏结合，Windows/Linux 内嵌菜单，macOS 兼容原生菜单栏 |
| **2. 活动栏** | Activity Bar | 最左侧竖排图标栏，切换主侧边栏视图 | 使用 `@vscode/codicons`：资源管理器（角色/资源）、搜索、Git 源码管理、插件与积木扩展、设置 |
| **3. 主侧边栏** | Primary Sidebar | 展示当前激活的功能面板 | 资源管理器模式下展示 `sprites/<Name>` 角色树、造型/声音列表；未打开项目时配合欢迎页（Welcome Dashboard）展示最近项目与模板 |
| **4. 多标签页主编辑区** | Multi-Tab Editor | 核心工作区，支持分屏与多标签切换 | 积木工作区（`scratch-blocks`）、造型编辑器（`scratch-paint`）、声音编辑器、`code.scratchdsl` 文本/Diff 视图都在这里以 Tab 形式打开 |
| **5. 底部面板** | Bottom Panel | 放输出日志、终端、问题提示 | 可折叠/拖拽高度；包含：**问题（Problems）**（Opcode 校验错误）、**输出（Output）**、**OneBlock 日志**、**终端（Terminal）** |
| **6. 右侧 AI 辅助栏** | Secondary AI Sidebar | 独立于主侧边栏的 AI 对话与变更审阅区 | 参考 `microsoft/vscode-copilot-chat` 的交互结构；Phase 1 先预留好开关和占位容器，Phase 3 正式接入 `TinadecCoreLite` |
| **7. 底部状态栏** | Status Bar | 全局状态一眼看清 | 左侧：Git 当前分支、同步按钮、错误/警告计数；右侧：VM 运行状态、OneBlock 连接状态、当前 AI 模型名称（多模型网关切换入口） |
| **8. 命令面板** | Command Palette | 键盘党神器（`Ctrl/Cmd + Shift + P`） | 快速搜角色跳转、一键打包导出 `.sb3`、执行 Git 拉取/提交、切换主题或调试面板 |

---

## 舞台（Stage）放在哪里？

在 Scratch 里，“舞台”既要能随时边改积木边看效果，又不能一直占死半个屏幕。建议采用**可停靠面板**的思路：
- 默认在主编辑区右侧或顶部保留一个**舞台停靠区**（可一键最大化成全屏演示模式，也可折叠收起）；
- 利用 `dockview` 的面板机制，允许用户把舞台拖到自己顺手的位置，甚至弹成独立浮窗（后续按需扩展）。

---

## 验收标准

Phase 1 完成时，团队成员打开 AgentWarp 应该有这种感觉：
> “这简直就是 VS Code 长出了 Scratch 的舞台和积木，图标不糊、拖拽不卡、快捷键顺手，而且把我的老 `.sb3` 拖进去立刻就能跑。”
