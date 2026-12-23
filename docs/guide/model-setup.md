# 配置 AI 模型

在使用 Ghost Blocks 行内补全、AI Agent 对话或矢量绘图辅助之前，你需要先配置可用的模型连接方式。AgentWarp 支持三种接入模式，并允许为不同任务独立分配模型，同时通过操作系统钥匙串隔离敏感凭证。

## 三种模型接入模式

你可以根据网络环境、预算与隐私需求选择以下任意一种或组合使用多种模式。

| 接入模式 | 是否需要 API Key | 联网要求 | 适用场景 |
| :--- | :--- | :--- | :--- |
| 内置起步 API（Built-in Starter API） | 无需手动申请 | 需要联网 | 首次体验 Ghost Blocks 与基础 Agent 对话 |
| 自定义 OpenAI 兼容 API | 需要 | 需要联网（或局域网可达） | 接入自有云端模型服务、团队网关或中转端点 |
| 本地离线 Ollama | 无需 | 模型下载后可完全离线 | 离线教室、低延迟补全与严格隐私项目 |

### 模式一：内置起步 API

1. 按 `Ctrl+,`（macOS：`Cmd+,`）打开悬浮设置窗口，切换到 `User` 标签页。
2. 在搜索栏输入 `model` 或进入 `AI Models` 分类。
3. 将服务提供方选择为 `Built-in Starter API`。
4. 点击 `测试连接（Test Connection）`，确认状态显示为已就绪即可开始使用。

### 模式二：自定义 OpenAI 兼容 API

AgentWarp 通过标准的 `/v1/chat/completions` 接口与流式响应（Streaming / SSE）协议对接任意 OpenAI 兼容服务。

1. 在 `AI Models` 设置中点击 `添加提供方（Add Provider）`，选择 `OpenAI Compatible`。
2. 填写以下字段：
   - **`Base URL`**：填写服务根地址（例如 `https://api.example.com/v1`；若后端已自动拼接 `/v1`，请按服务商文档保留一致）。
   - **`API Key`**：粘贴你的密钥。保存时会加密写入操作系统钥匙串，不会明文留在界面或项目文件中。
   - **`Model Name`**：填写服务商提供的精确模型标识。
   - **流式输出（Streaming）**：默认开启，用于降低对话首字延迟与补全响应等待时间。
3. 点击 `测试连接（Test Connection）`。测试会向目标端点的 `/v1/chat/completions` 发送一次最小化探针请求，并验证鉴权状态与响应格式。
4. 测试通过后点击 `保存`。

### 模式三：本地离线 Ollama

如果你已在本地运行 Ollama，可直接通过回环地址接入，无需将代码发送至外部网络。

1. 安装并启动 Ollama 服务，确保本地端口监听在 `http://127.0.0.1:11434`。
2. 在终端拉取所需模型，例如：

```bash
ollama pull qwen2.5-coder:3b
```

3. 在 AgentWarp 的 `AI Models` 设置中选择 `Local Ollama`。
4. 将 `Endpoint URL` 保持为默认值 `http://127.0.0.1:11434`（如修改过环境变量端口，请同步更新）。
5. 点击 `刷新模型列表`，从下拉框中选择本机已拉取的模型名。
6. 点击 `测试连接（Test Connection）`，确认本地服务可达。

> **注意：** 使用本地模型时，如果出现超时或显存不足，请先关闭不必要的后台程序，或切换至更轻量的量化档位。

## 独立角色分配（Role Assignment）

不同 AI 功能对延迟、上下文长度与多模态能力的要求不同。AgentWarp 允许你为三类角色分别指定独立模型与提供方：

| 角色名称 | 对应功能 | 推荐能力特征 |
| :--- | :--- | :--- |
| 行内补全模型（Inline Completion Model） | Ghost Blocks 自动续写建议 | 首字延迟极低、擅长代码/DSL 填充（FIM） |
| 对话智能体模型（Agent Chat Model） | 右侧 AI 侧边栏多轮对话、跨角色分析与审批变更生成 | 指令遵循能力强、上下文窗口充足、支持工具调用 |
| 矢量绘图模型（Vector Drawing Model） | AI 矢量工坊生成与修改 SVG 造型 | 支持多模态视觉理解与结构化 SVG 输出 |

### 配置方法

1. 打开悬浮设置窗口的 `AI Models > Role Assignment` 区域。
2. 分别为 `Inline Completion`、`Agent Chat` 与 `Vector Drawing` 选择已配置好的提供方与具体模型名称。
3. 若未单独指定某角色，工作台会回退使用你设定的默认对话模型。
4. 切换角色模型后，状态栏中的当前模型指示器会即时更新。

## 端侧垂直小模型规划与硬件分档

为进一步降低本地离线使用的内存占用与响应延迟，AgentWarp 规划了约 `0.5B` 参数量级的端侧垂直小模型路线，分别覆盖三类高频任务：

- **FIM（Fill-in-the-Middle）补全模型**：面向 `code.scratchdsl` 与积木上下文的快速行内补全。
- **NL2Scratch 模型**：将自然语言指令直接转换为符合语法规范的 Scratch 积木结构与 `code.scratchdsl`。
- **Multimodal SVG 模型**：面向造型草图理解与简洁矢量图（SVG）生成的轻量多模态模型。

> **状态说明：** 上述端侧垂直小模型属于规划中的可选能力。现阶段请先使用内置起步 API、OpenAI 兼容接口或本地 Ollama 模型。进度与架构细节请参阅 [路线图](/dev/roadmap) 与 [端侧模型、插件与编译器](/dev/plugins-edge-and-compiler)。

### 硬件分档参考

根据本机内存与算力，可参考以下量化档位规划：

| 档位 | 目标内存 | 文本/代码量化参考 | 多模态视觉模型参考 | 适用体验 |
| :--- | :--- | :--- | :--- | :--- |
| 基础云端档 | 8 GB | 不在本地加载推理模型 | 走云端多模态接口 | 流畅运行工作台与舞台预览 |
| `Lite` 轻量离线档 | 16 GB | `Q4_K_M` 量化 | `SmolVLM-500M` | 兼顾本地离线可用性与后台内存余量 |
| `Standard` 标准离线档 | 32 GB 及以上 | `Q8_0` 量化 | `Qwen2.5-VL-3B` | 更高的生成质量、更稳定的结构化输出与并发空间 |

## 密钥安全与隔离机制

AgentWarp 将模型访问密钥视为敏感凭证，与项目工程文件严格隔离。

### 操作系统钥匙串存储

所有 `API Key` 均加密存储在当前操作系统的原生钥匙串服务中：

- **macOS**：Keychain Access（钥匙串访问）
- **Windows**：Windows Credential Manager（凭据管理器）
- **Linux**：Secret Service API（`libsecret` / GNOME Keyring 或 KWallet）

### 工程导出隔离保证

- 导出或保存经典 `.sb3` 文件时，**绝不会**将任何 `API Key`、`Base URL` 鉴权头或钥匙串引用写入压缩包。
- 在 Git 文件夹项目中，`project.meta.json`、`assets/`、`sprites/Stage/` 以及 `sprites/<Name>/{sprite.json, code.scratchdsl}` 均不包含明文密钥，你可以安全地提交并推送项目仓库。
- 当你在另一台设备克隆同一项目时，只需在该设备的 `User` 设置中重新配置本地密钥即可。

## 常见问题排查

- **自定义 API 连接测试返回 `401`**：检查 `API Key` 是否复制完整、是否存在多余空格，以及密钥是否过期。
- **自定义 API 连接测试返回 `404`**：确认 `Base URL` 是否包含正确版本路径（例如 `/v1`），以免最终请求路径重复拼接或缺失。
- **Ollama 无法连接 `127.0.0.1:11434`**：确认 Ollama 进程正在运行，且未被系统防火墙或代理工具拦截本地回环流量。
- **Linux 提示无法保存密钥**：安装并启动 `gnome-keyring` 或对应桌面环境的 Secret Service 组件后重试。

## 后续步骤

模型测试通过后，即可前往 [AI 编程：Ghost Blocks、分屏 DSL 与对话](/guide/ai-coding) 学习行内补全、分屏同步与审批制 Agent 工作流。
