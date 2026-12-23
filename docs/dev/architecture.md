# 系统架构与 Tauri IPC 契约

本文档定义 AgentWarp 的三层系统架构、进程边界、Tauri 2 IPC 命令注册表、二进制资源协议与关键数据流。所有前后端通信必须通过本契约声明的强类型接口进行，禁止前端直接访问文件系统或绕过宿主进程执行 Shell 命令。

## 1. 三层架构总览

AgentWarp 采用**前端表现层 + Rust 安全宿主层 + 无头 Agent 内核层**的三层分离架构：

```text
+-------------------------------------------------------------------+
| Layer 1: 前端工作台 (Modified turbowarp-gui, WebView2/WKWebView)  |
| - VS Code 骨架 (dockview / allotment / codicons) + Token 皮肤     |
| - scratch-blocks (SVG, Stage 5 替换为 wgpu) + scratch-vm/render   |
| - Ghost Blocks SVG 覆盖层、Visual Block Diff、Commit Graph UI     |
+---------------------------------+---------------------------------+
                                  | Tauri 2 IPC (invoke / events)
                                  | + asset:// 自定义协议
                                  v
+-------------------------------------------------------------------+
| Layer 2: Tauri 2 Rust 宿主 (核心进程)                             |
| - sb3-core (解包/打包/MD5 去重/GC) & oneblock-ir (AST/DSL 往返)   |
| - git2 / CLI 包装器、OS Keychain、代理配置与国内直连同步          |
| - 权限裁决、oneblock_proxy、Liunium sidecar 生命周期与健康监控    |
+---------------------------------+---------------------------------+
                                  | 本地回环 HTTP/SSE (/api/v1)
                                  | 仅绑定 127.0.0.1 + 临时令牌
                                  v
+-------------------------------------------------------------------+
| Layer 3: Liunium .NET 11 Headless Agent Core (Sidecar 进程)       |
| - Liunium v0.1.0 + LiuniumAgent v0.1.0                            |
| - DmaEA / TinaChat / ModelHealthRegistry / Governance / LoopGuard |
| - ToolHost (PathGuard / McpBridge) + CheckpointDiff (SHA-256)     |
| - SQLite 持久化 (Storage.Migrations.Sqlite)                       |
+-------------------------------------------------------------------+
```

## 2. 分层职责矩阵

| 职责域 | 前端 (`turbowarp-gui`) | Tauri 2 Rust 宿主 | `Liunium` `.NET 11` Sidecar |
| --- | --- | --- | --- |
| UI 布局、主题 Token、积木画布 | 主责 | 仅提供原生窗口边框/菜单钩子 | 无 |
| `scratch-vm` 运行与 2-Tick Dry-Run | 主责（含无头 VM 实例） | 提供测试触发 IPC | 通过工具桥接调用验证结果 |
| `.sb3` 解包/打包与资产 MD5 去重 | 仅传路径与元数据 | 主责（`sb3-core`） | 禁止直接操作 ZIP |
| `Scratch-IR` ↔ `code.scratchdsl` 编解码 | 消费诊断与预览 | 主责（`oneblock-ir`） | 消费 DSL 文本与错误码 |
| Git 操作、Commit Graph、3-way Merge | 视图与人工裁决交互 | 主责（`git2`/CLI + Keychain） | 只读查看状态或触发受控提案 |
| 大体积造型/声音二进制加载 | 通过 `asset://` URL 读取 | 主责（授权目录映射与流式响应） | 不直接传输二进制主体 |
| LLM 路由、SSE 事件流、工具循环与审批 | 订阅事件与展示审批卡片 | 管理进程启停与端口令牌分发 | 主责 |
| 文件变更快照与 SHA-256 回滚 | 展示 Diff 与触发回滚 | 校验宿主级权限 | 主责（`CheckpointDiff`） |
| OneBlock `/oneblock/v1` 请求代理 | 发起语义请求 | 主责（`oneblock_proxy`） | 通过宿主桥接访问 |

## 3. Tauri IPC 公共类型与错误枚举

所有 IPC 命令返回统一结构：成功返回对应 Payload，失败返回可序列化的 `IpcError`。

```ts
export type IpcErrorCode =
  | "E_IO"
  | "E_PERMISSION_DENIED"
  | "E_INVALID_INPUT"
  | "E_NOT_FOUND"
  | "E_SB3_CORRUPT"
  | "E_IR_DIAGNOSTIC"
  | "E_GIT_CONFLICT"
  | "E_GIT_AUTH"
  | "E_CHECKPOINT_HASH_MISMATCH"
  | "E_ONEBLOCK_UPSTREAM"
  | "E_SIDECAR_UNAVAILABLE";

export interface IpcError {
  code: IpcErrorCode;
  message: string;
  detail?: string;
  /** 仅当 code === "E_IR_DIAGNOSTIC" 时填充 */
  diagnostics?: IrDiagnostic[];
  /** 可用于重试或 UI 定位的上下文键 */
  context?: Record<string, string>;
}

export interface IrDiagnostic {
  code:
    | "E_SYNTAX"
    | "E_UNKNOWN_OPCODE"
    | "E_MISSING_EXT"
    | "E_INVALID_INPUT"
    | "E_DANGLING_PTR";
  file: string;
  line: number;
  column: number;
  message: string;
}
```

## 4. 正式 Tauri IPC 命令注册表

### 4.1 工程打开、保存、解构与打包

| Rust 命令名 | TS 调用名 | 请求参数 | 响应结构 | 关键错误码 |
| --- | --- | --- | --- | --- |
| `project_open_sb3` | `project_open_sb3` | `OpenSb3Request` | `OpenProjectResponse` | `E_NOT_FOUND`, `E_SB3_CORRUPT` |
| `project_open_dir` | `project_open_dir` | `OpenDirRequest` | `OpenProjectResponse` | `E_NOT_FOUND`, `E_IR_DIAGNOSTIC` |
| `project_save` | `project_save` | `SaveProjectRequest` | `SaveProjectResponse` | `E_IO`, `E_IR_DIAGNOSTIC` |
| `project_deconstruct` | `project_deconstruct` | `DeconstructRequest` | `DeconstructResponse` | `E_SB3_CORRUPT`, `E_IO` |
| `project_pack_sb3` | `project_pack_sb3` | `PackSb3Request` | `PackSb3Response` | `E_IR_DIAGNOSTIC`, `E_IO` |

```ts
export interface OpenSb3Request {
  sb3Path: string;
  targetDir?: string;
}

export interface OpenDirRequest {
  workspaceDir: string;
}

export interface OpenProjectResponse {
  workspaceDir: string;
  metaJson: string;
  projectJson: string;
  assetBaseUrl: string; // e.g. "asset://localhost/<scope_id>/"
  diagnostics: IrDiagnostic[];
}

export interface SaveProjectRequest {
  workspaceDir: string;
  projectJson: string;
  /** 默认开启 orphan GC 与确定性排序 */
  runAssetGc?: boolean;
}

export interface SaveProjectResponse {
  writtenFiles: string[];
  removedOrphanAssets: string[];
  contentHash: string;
}

export interface DeconstructRequest {
  sb3Path: string;
  outputDir: string;
  overwrite?: boolean;
}

export interface DeconstructResponse {
  workspaceDir: string;
  spriteCount: number;
  assetCount: number;
  deduplicatedCount: number;
}

export interface PackSb3Request {
  workspaceDir: string;
  outputSb3Path: string;
}

export interface PackSb3Response {
  outputSb3Path: string;
  sizeBytes: number;
  sha256: string;
}
```

### 4.2 Git 操作

| Rust 命令名 | 请求参数 | 响应结构 | 关键错误码 |
| --- | --- | --- | --- |
| `git_status` | `{ workspaceDir: string }` | `GitStatusResponse` | `E_NOT_FOUND`, `E_IO` |
| `git_commit` | `GitCommitRequest` | `{ oid: string }` | `E_INVALID_INPUT`, `E_IO` |
| `git_log_graph` | `GitLogRequest` | `CommitGraphResponse` | `E_NOT_FOUND`, `E_IO` |
| `git_diff_blocks` | `GitDiffRequest` | `BlockDiffResponse` | `E_IR_DIAGNOSTIC`, `E_NOT_FOUND` |
| `git_merge` | `GitMergeRequest` | `GitMergeResponse` | `E_GIT_CONFLICT`, `E_IO` |
| `git_sync_remote` | `GitSyncRequest` | `GitSyncResponse` | `E_GIT_AUTH`, `E_GIT_CONFLICT` |

```ts
export interface GitStatusResponse {
  branch: string;
  ahead: number;
  behind: number;
  staged: string[];
  unstaged: string[];
  conflicts: string[];
}

export interface GitCommitRequest {
  workspaceDir: string;
  message: string;
  authorName?: string;
  authorEmail?: string;
  paths?: string[];
}

export interface GitLogRequest {
  workspaceDir: string;
  limit?: number;
  branch?: string;
}

export interface CommitGraphResponse {
  nodes: Array<{
    oid: string;
    parents: string[];
    author: string;
    timestamp: number;
    message: string;
    refs: string[];
  }>;
}

export interface GitDiffRequest {
  workspaceDir: string;
  baseRef: string;
  targetRef: string;
}

export interface BlockDiffResponse {
  sprites: Array<{
    spriteName: string;
    added: string[];
    removed: string[];
    modified: string[];
    positionOnly: string[];
  }>;
}

export interface GitMergeRequest {
  workspaceDir: string;
  sourceBranch: string;
}

export interface GitMergeResponse {
  status: "clean" | "conflict";
  mergeCommitOid?: string;
  conflictFiles: string[];
}

export interface GitSyncRequest {
  workspaceDir: string;
  remote: string;
  branch: string;
  direction: "pull" | "push";
  proxyUrl?: string;
}

export interface GitSyncResponse {
  updatedRefs: string[];
  message: string;
}
```

### 4.3 检查点与回滚、OneBlock 代理及 Liunium 状态

| Rust 命令名 | 请求参数 | 响应结构 | 关键错误码 |
| --- | --- | --- | --- |
| `checkpoint_list` | `{ workspaceDir: string }` | `CheckpointListResponse` | `E_SIDECAR_UNAVAILABLE` |
| `checkpoint_create` | `{ workspaceDir: string; label: string }` | `CheckpointEntry` | `E_IO`, `E_SIDECAR_UNAVAILABLE` |
| `checkpoint_rollback` | `{ workspaceDir: string; checkpointId: string; expectedSha256: string }` | `RollbackResponse` | `E_CHECKPOINT_HASH_MISMATCH`, `E_IO` |
| `oneblock_proxy` | `OneBlockProxyRequest` | `OneBlockProxyResponse` | `E_ONEBLOCK_UPSTREAM`, `E_PERMISSION_DENIED` |
| `liunium_status` | `{}` | `LiuniumStatusResponse` | `E_SIDECAR_UNAVAILABLE` |

```ts
export interface CheckpointEntry {
  id: string;
  label: string;
  createdAt: string;
  manifestSha256: string;
  fileCount: number;
}

export interface CheckpointListResponse {
  items: CheckpointEntry[];
}

export interface RollbackResponse {
  checkpointId: string;
  restoredFiles: string[];
  verifiedSha256: string;
}

export interface OneBlockProxyRequest {
  method: "GET" | "POST";
  /** 必须以 "/oneblock/v1/" 开头，宿主拒绝任意路径穿越 */
  path: string;
  body?: unknown;
  timeoutMs?: number;
}

export interface OneBlockProxyResponse {
  status: number;
  headers: Record<string, string>;
  body: unknown;
}

export interface LiuniumStatusResponse {
  state: "starting" | "ready" | "degraded" | "stopped" | "crashed";
  version: string;
  agentVersion: string;
  baseUrl?: string;
  authToken?: string;
  pid?: number;
  lastError?: string;
}
```

## 5. 大体积二进制资产协议（Tauri `asset://`）

Scratch 项目常包含数十 MB 的 SVG/PNG 造型与 WAV/MP3 音频。禁止将资产转换为 Base64 经由 JSON IPC 传输。

- **协议映射**：Rust 宿主在打开工程时将 `<workspaceDir>/assets/` 注册进 Tauri `asset` 作用域，返回作用域前缀 `asset://localhost/<scope_id>/`。
- **内容寻址**：前端请求 `asset://localhost/<scope_id>/<md5>.<ext>`，宿主校验 `<md5>` 格式与规范化路径（阻止 `..` 穿越）后直接零拷贝/流式响应，并携带 `Cache-Control: immutable`。
- **生命周期**：工程切换或窗口关闭时立即撤销旧作用域，避免跨项目越权读取。

## 6. 关键数据流走查

### 6.1 打开并保存 `.sb3` 工程

1. 前端调用 `project_open_sb3`，Rust `sb3-core` 解压 ZIP、按内容 MD5 去重写入 `assets/`，生成 `project.meta.json` 与各角色 `sprite.json` / `code.scratchdsl`。
2. 前端通过 `assetBaseUrl` 加载造型与音频，向 `scratch-vm` 注入规范化 `projectJson`。
3. 用户编辑后保存，前端调用 `project_save`；Rust 宿主经 `oneblock-ir` 执行确定性序列化、孤儿资产 GC 与原子落盘，并返回最新 `contentHash`。

### 6.2 AI 修改与检查点回滚

1. 前端通过 `liunium_status` 获取本地 `127.0.0.1` 端点与临时令牌。
2. 发起任务前，宿主/Sidecar 自动调用 `checkpoint_create` 记录工作区 manifest SHA-256。
3. `LiuniumAgent` 经 SSE 推送 `tool_start` / `tool_end`；涉及写入或扩展执行前推送 `approval_required`。
4. 若用户拒绝或验证未通过，前端调用 `checkpoint_rollback` 并携带 `expectedSha256`，宿主校验哈希匹配后执行原子恢复。
