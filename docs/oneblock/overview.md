# OneBlock 开放协议概览

OneBlock（`/oneblock/v1`）是 AgentWarp 面向外部 Agent、脚本工具与教学自动化系统暴露的本地开放协议，用于以统一、受控的方式读写工程、查看差异、管理检查点并交互式控制舞台。

> 完整协议规范、JSON Schema、错误码与示例代码请访问独立官方文档站：[OneBlock 开放协议官方文档站](https://xiguaooo.github.io/oneblock-docs/)。

## 明确分层边界

OneBlock 与编辑器界面、脚本中间表示各司其职，避免工具耦合。

| 层级 | 组件 | 核心职责 | 典型形态 |
| --- | --- | --- | --- |
| **应用与交互层** | `AgentWarp IDE` | 桌面工作区、主题、可视化 Git、AI 矢量工坊、插件管理与用户授权弹窗 | Tauri 桌面客户端界面 |
| **数据与脚本表示层** | `Scratch-IR` | 将积木工程解构为可读、可对比的目录树与纯文本脚本 | `project.meta.json`、`assets/`、`sprites/<Name>/code.scratchdsl` |
| **开放协议与控制层** | `OneBlock /oneblock/v1` | 向本地或受信任的外部客户端提供标准化动作调用、事件推送与细粒度权限控制 | HTTP POST + WebSocket 接口 |

## 传输方式与本地端点

OneBlock 默认仅监听本机回环地址 `127.0.0.1`，默认端口为 `8765`。

| 传输模式 | 端点格式 | 适用场景 |
| --- | --- | --- |
| **HTTP POST** | `http://127.0.0.1:8765/oneblock/v1/<action>` | 一次性请求/响应调用（如读取项目元数据、提交脚本修改、查询差异） |
| **Forward WebSocket** | `ws://127.0.0.1:8765/oneblock/v1/ws` | 外部客户端主动连接 IDE，持续订阅舞台状态、日志与幽灵积木事件 |
| **Reverse WebSocket** | 由用户在协议设置中配置目标 WS 地址 | 当外部控制器无法直接连入本机时，由 AgentWarp 主动发起反向连接 |

### 调用示例（HTTP POST）

```json
// POST http://127.0.0.1:8765/oneblock/v1/project.get_meta
{
  "action": "project.get_meta",
  "params": {},
  "echo": "req-001"
}
```

## 权限作用域（Scopes）

每个接入 OneBlock 的客户端都必须声明所需的最小权限作用域，共划分为 `5` 个彼此独立的 Scope。

| Scope | 允许的操作范围 | 风险等级 |
| --- | --- | --- |
| `read` | 读取工程元信息、角色列表、造型清单、`code.scratchdsl` 内容与当前舞台状态 | 低 |
| `write` | 修改角色属性、更新 `code.scratchdsl` 脚本、新增或替换造型与音频资产 | 中 |
| `execute` | 启动/停止舞台、触发广播、注入模拟键鼠输入（Stage Use）与运行测试 | 中 |
| `diff` | 生成、查询或比对文本差异、可视化积木差异与 `CheckpointDiff` 快照 | 低 |
| `native` | 调用受控的本地系统能力（如编译导出、非沙箱拓展桥接与本地工具链执行） | 高（需显式确认） |

> 安全提示：任何包含 `native` 或越出默认沙箱边界的调用，都会触发 AgentWarp IDE 的显式确认对话框，且默认操作为拒绝（参见 [插件、Skills 与多端导出打包](/guide/plugins-skills-and-export)）。

## 核心 Action 与 Event 家族

OneBlock 通过点分命名空间组织所有动作（Action）与事件（Event），确保客户端可以按模块精确授权与订阅。

| 命名空间 | 代表性用途 | 常见关联 Scope |
| --- | --- | --- |
| `project.*` | 打开、保存、读取工程元信息（`project.meta.json`）、触发 `.sb3` 导出 | `read` / `write` |
| `sprite.*` | 列举、创建、重命名角色，读写 `sprite.json` 属性与造型引用 | `read` / `write` |
| `script.*` | 读取、校验、增量替换或格式化 `sprites/<Name>/code.scratchdsl` 脚本 | `read` / `write` |
| `diff.*` | 请求行级文本差异或 **Visual Block Diff** 结构化积木差异数据 | `diff` |
| `checkpoint.*` | 创建、列出、对比与回滚 `CheckpointDiff` 工程检查点 | `diff` / `write` |
| `vm.*` | 控制绿旗运行、停止、读取运行时变量/坐标、捕获舞台帧与模拟输入 | `read` / `execute` |
| `completion.suggest_ghost` | 向编辑器推送实时续写建议，在积木画布中渲染为 **Ghost Blocks**（幽灵积木） | `read` / `write` |

### 订阅事件示例（Forward WebSocket）

外部客户端连接 `ws://127.0.0.1:8765/oneblock/v1/ws` 后，可发送订阅请求接收实时事件：

```json
{
  "action": "event.subscribe",
  "params": {
    "types": ["project.changed", "diff.ready", "vm.started", "vm.stopped"],
    "watch_variables": ["score"]
  },
  "echo": "sub-001"
}
```

## 安全与集成注意事项

- **默认仅限本机回环**：服务端默认绑定 `127.0.0.1:8765`，不直接暴露到公网或局域网接口。
- **最小权限原则**：集成脚本或第三方 Agent 应仅申请所需 Scope（例如只读审计工具仅申请 `read` 与 `diff`，不申请 `write` 或 `native`）。
- **幂等与检查点**：在通过 `script.*` 或 `sprite.*` 执行批量修改前，建议先调用 `checkpoint.*` 创建可回滚的 `CheckpointDiff` 快照。
- **Reverse WS 鉴权**：启用反向 WebSocket 时，应仅填写受信任的控制器地址，并在确认连接来源后启用会话。

## 延伸阅读

- 查看完整字段定义、错误码、事件负载与 SDK 示例：[OneBlock 开放协议官方文档站](https://xiguaooo.github.io/oneblock-docs/)。
- 了解 `code.scratchdsl` 语法与解构目录规范：[目录化工程与可视化 Git 协作](/guide/git-and-collaboration) 与 [Scratch-IR DSL](/dev/scratch-ir-dsl)。
- 了解 AgentWarp 中如何借助 OneBlock 驱动 Stage Use 与幽灵积木：[进阶能力：AI 自写拓展、自愈调试与 Stage Use](/guide/ai-extensions-and-stage-use) 与 [Agent 与幽灵积木](/dev/agent-and-ghost-blocks)。
