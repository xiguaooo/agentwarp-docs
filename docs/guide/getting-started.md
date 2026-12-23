# 认识 AgentWarp 与安装启动

AgentWarp 是一款面向 Scratch 生态的 AI 原生桌面创作工作台。它在保留 Scratch 积木编程兼容性的基础上，引入了原生 IDE 工作台布局、确定性 DSL（`code.scratchdsl`）、Git 文件夹工程解构以及可控的 AI 辅助编程与美术流程。

本文帮助你在首次使用前了解 AgentWarp 与传统工具的差异，完成桌面端安装，并通过欢迎面板创建或导入第一个项目。

## 与 Scratch、TurboWarp 的七维对比

下表从工程形态、代码表示、协作方式、AI 能力与性能特性等七个维度说明 AgentWarp 与 Scratch Desktop、TurboWarp 的区别。

| 对比维度 | Scratch Desktop | TurboWarp | AgentWarp |
| :--- | :--- | :--- | :--- |
| 核心定位 | 入门级图形化编程编辑器 | 高性能 Scratch 兼容编译器与播放器 | AI 原生、可工程化协作的 Scratch 桌面 IDE |
| 工作台结构 | 单窗体固定分区（积木 / 造型 / 声音） | 增强版 Scratch 单窗体，附带插件设置 | 8 区域原生 VS Code 风格工作台，支持分屏与专注模式 |
| 工程存储格式 | 单个 `.sb3` 二进制压缩包 | 单个 `.sb3` 二进制压缩包 | 支持经典 `.sb3` 与解构后的 Git 文件夹工程 |
| 代码表示方式 | 仅 Blockly 图形积木与内部 `project.json` | 仅 Blockly 图形积木与内部 `project.json` | 图形积木与可读文本 `code.scratchdsl` 实时双向同步 |
| 版本控制与协作 | 无内置版本控制，合并困难 | 无内置版本控制 | 原生 Git 状态追踪、分支切换、行级 diff 与回滚 |
| AI 辅助能力 | 无 | 无 | 行内 Ghost Blocks 补全、多模态矢量工坊、审批制 Agent 对话 |
| 运行与扩展能力 | 标准虚拟机，官方扩展 | JIT 编译加速、自定义扩展、打包导出 | 兼容 Scratch/TurboWarp 生态，支持端侧小模型与扩展工具链 |

如需深入了解底层架构设计，请参阅 [架构总览](/dev/architecture) 与 [路线图](/dev/roadmap)。

## 系统要求与硬件分级

AgentWarp 对基础积木创作与本地 AI 模型推理设置了不同的内存要求。

| 硬件项 | 基础创作与云端 API 模式 | 本地离线模型（Lite 档） | 本地离线模型（Standard 档） |
| :--- | :--- | :--- | :--- |
| 操作系统 | macOS 12+ / Windows 10 21H2+ / Linux x64（Ubuntu 22.04+ 或同类发行版） | 同左 | 同左 |
| 内存（RAM） | 8 GB | 16 GB | 32 GB 及以上 |
| 可用磁盘空间 | 1.5 GB（仅应用本体与缓存） | 6 GB（含量化模型权重） | 15 GB 及以上 |
| 处理器 | 64 位双核及以上 | Apple Silicon M1+ 或 6 核以上 x64 | Apple Silicon M2 Pro+ 或支持 AVX2/GPU 加速的处理器 |
| 网络连接 | 安装与云端 API 模式需要联网 | 模型下载后可完全离线运行 | 模型下载后可完全离线运行 |

关于不同模型的量化规格与角色分配细节，请参阅 [配置 AI 模型](/guide/model-setup)。

## 安装与系统权限

按照你的操作系统选择对应的安装步骤，并确认所需的文件系统与安全权限。

### macOS

1. 下载与芯片架构匹配的安装镜像（Apple Silicon 选择 `arm64`，Intel 选择 `x64`）。
2. 双击 `.dmg` 文件，将 `AgentWarp.app` 拖入 `应用程序`（`Applications`）目录。
3. 首次启动时，若系统提示无法验证开发者或来源限制，前往 `系统设置 > 隐私与安全性`，点击 `仍要打开`。
4. 当工作台请求访问 `文稿` 或 `桌面` 中的工程目录时，点击 `好` 授予文件夹读写权限。
5. 如需使用本地系统钥匙串保存 API Key，在系统弹出钥匙串授权框时选择 `始终允许` 或输入登录密码确认。

### Windows

1. 下载 Windows 安装包（`.exe` 安装程序，或免安装便携版压缩包）。
2. 双击运行安装程序，选择安装路径（默认为当前用户目录，无需管理员权限）。
3. 若出现 Windows Defender SmartScreen 提示，点击 `更多信息`，再点击 `仍要运行`。
4. 启动后，确保防火墙允许本地回环地址 `http://127.0.0.1:11434` 通信，以便后续连接本地 Ollama 服务。

### Linux

1. 下载 `AppImage` 或 `.deb` / `.rpm` 软件包。
2. 若使用 `AppImage`，在终端执行以下命令赋予执行权限并启动：

```bash
chmod +x AgentWarp-*.AppImage
./AgentWarp-*.AppImage
```

3. 若使用 Debian/Ubuntu 系 `.deb` 包，执行：

```bash
sudo dpkg -i agentwarp_*.deb
sudo apt-get install -f
```

4. 如需安全保存模型 API Key，请确保系统已安装并运行 `libsecret` / GNOME Keyring 或 KWallet 服务。

## 首次启动：欢迎面板（Welcome Dashboard）

首次启动 AgentWarp 或关闭所有打开的项目后，窗口会显示欢迎面板。欢迎面板集中提供最近项目记录、新建入口、仓库克隆入口与官方模板库。

### 面板主要入口

| 入口名称 | 功能说明 | 适用场景 |
| :--- | :--- | :--- |
| 最近项目（Recent Projects） | 以卡片列表展示最近打开的工程，包含舞台缩略图、工程路径、工程类型标识与当前 Git 分支名 | 快速恢复日常开发与切换分支 |
| 新建 Git 文件夹项目（New Git Folder Project） | 创建标准解构目录结构的工程并可选初始化 Git 仓库 | 需要文本 diff、版本管理或 AI 协作的长期项目 |
| 新建经典 `.sb3` 项目（New Classic `.sb3`） | 创建传统的单文件 `.sb3` 工程 | 需要立即分享给 Scratch / TurboWarp 用户的轻量项目 |
| 从 Git 克隆（Clone from Git） | 输入远程 Git 仓库地址并选择本地目录，克隆完成后自动打开工作台 | 参与团队协作或学习开源示例仓库 |
| 官方模板库（Official Template Gallery） | 提供预置工程模板，如平台跳跃（Platformer）、角色扮演（RPG）、弹幕射击（Shooter）等 | 快速验证玩法原型或熟悉 DSL 结构 |

### 统一 Git 文件夹项目结构

新建 Git 文件夹项目后，AgentWarp 会在本地生成如下标准目录布局：

```text
my-project/
├── project.meta.json
├── assets/
│   ├── <md5_hash>.svg
│   ├── <md5_hash>.png
│   └── <md5_hash>.wav
└── sprites/
    ├── Stage/
    │   ├── sprite.json
    │   └── code.scratchdsl
    └── <Name>/
        ├── sprite.json
        └── code.scratchdsl
```

各组成部分的职责如下：

- `project.meta.json`：记录项目元数据、舞台基础配置、扩展列表与全局设置。
- `assets/`：位于项目根目录，统一存放按内容 MD5 哈希命名的造型图片与声音文件，避免重复素材占用空间。
- `sprites/Stage/`：存放舞台背景配置与全局舞台脚本。
- `sprites/<Name>/`：每个角色对应一个子目录，包含属性与资源引用的 `sprite.json`，以及由积木双向同步生成的 `code.scratchdsl`。

> **提示：** 如果你希望了解如何把现有项目纳入 Git 流程或查看差异对比，请参阅 [Git 版本控制与协作](/guide/git-and-collaboration)。

## 导入现有 `.sb3` 文件

你可以直接把从 Scratch 官网、Scratch Desktop 或 TurboWarp 下载的 `.sb3` 文件导入 AgentWarp，无需手动解压。

1. 在欢迎面板点击 `打开文件` 或使用快捷键 `Ctrl+O`（macOS：`Cmd+O`）。
2. 在文件对话框中选择目标 `.sb3` 文件并确认。
3. 在弹出的打开方式选项中选择其一：
   - **以经典 `.sb3` 模式打开**：保持单文件读写，适合快速预览与小改动。
   - **转换为 Git 文件夹项目**：自动将压缩包解构为 `project.meta.json`、根目录 `assets/` 以及 `sprites/Stage/`、`sprites/<Name>/{sprite.json, code.scratchdsl}` 目录结构。
4. 等待资产校验与 `code.scratchdsl` 首次生成完成。你可以在底部面板的 `问题（Problems）` 视图确认是否存在未知扩展积木提示。

## 运行第一个项目

无论通过模板创建还是导入 `.sb3`，都可以按以下步骤验证运行环境是否正常。

1. 在欢迎面板的官方模板库中选择 `Platformer`（平台跳跃）模板。
2. 选择保存目录，点击 `创建项目`。
3. 等待工作台加载完毕后，在右侧可停靠舞台预览区顶部点击 **绿旗** 按钮启动程序。
4. 使用键盘方向键或空格键测试角色移动与跳跃响应。
5. 点击 **红色停止** 按钮结束运行。
6. 按下 `Ctrl+Shift+I`（macOS：`Cmd+Shift+I`）打开右侧 AI 侧边栏前，建议先完成 [配置 AI 模型](/guide/model-setup)。

## 常见问题排查

- **欢迎面板中某条最近项目显示失效**：该项目在外部被移动或删除。右键点击该条目选择从列表中移除，或通过 `Ctrl+O`（macOS：`Cmd+O`）重新定位。
- **导入 `.sb3` 后缺少某些第三方扩展积木**：请查看底部 `问题（Problems）` 面板中的扩展 opcode 提示，并参阅 [AI 扩展与舞台使用](/guide/ai-extensions-and-stage-use) 与 [故障排除与术语表](/guide/troubleshooting-and-glossary)。
- **首次启动提示界面过大或侧边栏过于拥挤**：参阅 [工作台布局、皮肤与专注模式](/guide/workspace-and-themes) 了解如何切换专注模式或调整面板尺寸。
