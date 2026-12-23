# 解构目录、Git 引擎与 Visual Block Diff

本文档定义 AgentWarp 将单体 `.sb3` 压缩包解构为对 Git 友好的确定性目录结构、JSON 元数据 Schema、资产 MD5 去重与孤儿回收、Rust Git 引擎、`Visual Block Diff` 渲染契约、3-way 合并规则及国内网络远端同步策略。

## 1. 标准解构目录布局

二进制 `.sb3` 文件无法在 Git 中进行行级 diff 或并发合并。`sb3-core` 将每个工程解构为以下规范目录：

```text
<project-root>/
  .agentwarp/
    workspace.json          # 仅本地状态（建议加入 .gitignore）
  project.meta.json         # 全局工程元数据、扩展清单、舞台与角色顺序
  assets/                   # MD5 内容寻址资产池（自动去重）
    83a9787d4cb6f3b7632b4ddfebf74367.wav
    cd21514d0531fdffb22204e0ec5ed84b.svg
  sprites/
    Stage/
      sprite.json           # 舞台属性、造型/声音清单与变量初始值
      code.scratchdsl       # 舞台脚本 DSL
    <Name>/
      sprite.json           # 角色坐标、尺寸、方向、造型/声音清单
      code.scratchdsl       # 角色脚本 DSL
```

`<Name>` 在落盘前经过跨平台文件名消毒（替换 `/ \ : * ? " < > |` 并规避 `CON`/`NUL` 等 Windows 保留名），冲突时附加稳定短哈希后缀。真实显示名始终保留于 `sprite.json` 的 `name` 字段。

## 2. 元数据文件完整示例

### 2.1 `project.meta.json`

```json
{
  "agentwarpFormat": "1.0",
  "extensions": [
    "pen",
    {
      "id": "customSensor",
      "source": "workspace://extensions/customSensor.ts",
      "trustLevel": "sandboxed"
    }
  ],
  "meta": {
    "agent": "AgentWarp/0.1.0",
    "semver": "3.0.0",
    "vm": "2.3.4"
  },
  "monitors": [
    {
      "id": "var_score",
      "mode": "default",
      "opcode": "data_variable",
      "params": {
        "VARIABLE": "score"
      },
      "spriteName": null,
      "value": 0,
      "visible": true,
      "x": 5,
      "y": 5
    }
  ],
  "projectName": "PlatformerDemo",
  "spritesOrder": [
    "Stage",
    "Player"
  ],
  "stageSize": {
    "height": 360,
    "width": 480
  },
  "targetFps": 30
}
```

### 2.2 `sprites/<Name>/sprite.json`

```json
{
  "broadcasts": {},
  "costumes": [
    {
      "assetId": "cd21514d0531fdffb22204e0ec5ed84b",
      "dataFormat": "svg",
      "md5ext": "cd21514d0531fdffb22204e0ec5ed84b.svg",
      "name": "idle",
      "rotationCenterX": 24,
      "rotationCenterY": 24
    }
  ],
  "currentCostume": 0,
  "direction": 90,
  "draggable": false,
  "isStage": false,
  "layerOrder": 1,
  "lists": {},
  "name": "Player",
  "rotationStyle": "left-right",
  "size": 100,
  "sounds": [
    {
      "assetId": "83a9787d4cb6f3b7632b4ddfebf74367",
      "dataFormat": "wav",
      "md5ext": "83a9787d4cb6f3b7632b4ddfebf74367.wav",
      "format": "",
      "name": "pop",
      "rate": 48000,
      "sampleCount": 1123
    }
  ],
  "variables": {
    "var_vy": [
      "vy",
      0
    ]
  },
  "visible": true,
  "volume": 100,
  "x": 0,
  "y": -60
}
```

## 3. MD5 资产去重与孤儿回收（Orphan GC）

- **写入去重**：每次导入造型或音频时，`sb3-core` 计算原始内容二进制 MD5（小写十六进制），若 `assets/<md5>.<ext>` 已存在且大小一致则跳过物理写入，直接复用引用计数。
- **孤儿回收**：执行 `project_save` 且 `runAssetGc: true` 时，宿主扫描 `project.meta.json` 及全部 `sprites/*/sprite.json` 中的 `md5ext` 引用集合 `R`，列出 `assets/` 目录中实际文件集合 `F`。差集 `F - R` 仅在以下条件同时满足时安全删除：
  - 不存在未解决的 Git 合并冲突（防止误删对端分支仍引用的资产）；
  - 未被用户手动标记在 `.agentwarp/pinned-assets.json` 中。

## 4. 五条确定性序列化规则

为保证零无意义 Git Diff，所有写入磁盘的工程文件必须遵守以下规则：

1. **ASCII 键名升序**：所有 JSON 对象键严格按 ASCII 字典序递归排序。
2. **固定缩进**：JSON 文件统一使用 `2` 空格缩进；`code.scratchdsl` 统一使用 `4` 空格缩进；禁止使用 Tab 缩进。
3. **统一换行符**：全平台强制写入 `LF`（`\n`），禁止输出 `CRLF`（`\r\n`），文件末尾保留单一换行符。
4. **4 位小数浮点规范化**：坐标、方向、缩放、音量等浮点数值统一四舍五入至最多 `4` 位小数，并剔除 `-0.0` 与多余尾随零。
5. **稳定 Block ID**：遵循 [Scratch-IR 与 DSL 正式规范](/dev/scratch-ir-dsl) 的确定性 ID 规则，未修改的脚本块跨次保存 ID 恒定不变。

## 5. Rust Git 引擎与 Commit Graph 数据契约

宿主层优先使用 `git2`（libgit2）执行本地只读与基础提交操作，针对 SSH 代理、LFS 或复杂凭据回退至受控系统 Git CLI 调用。禁止在前端通过 Node 子进程调用 Git。

前端 `Commit Graph` 组件消费 `git_log_graph` 返回的 DAG 节点数组：

```ts
export interface CommitGraphNode {
  oid: string;
  parents: string[];       // length 0=root, 1=normal, >=2=merge
  author: string;
  timestamp: number;       // Unix seconds (UTC)
  message: string;
  refs: string[];          // e.g. ["HEAD -> main", "origin/main", "tag: v0.1"]
}
```

渲染器按拓扑序分配泳道索引（lane index），支持点击任意两个节点触发 `git_diff_blocks`。

## 6. Visual Block Diff 渲染规则

`Visual Block Diff` 将 `baseRef` 与 `targetRef` 的 `code.scratchdsl` 解析为双侧 AST，按稳定 Block ID 与子树哈希对齐后输出四类标记：

| 变更类型 | 视觉着色 Token | 渲染行为 |
| --- | --- | --- |
| 新增积木/脚本（Added） | `--aw-diff-added`（绿色） | 积木轮廓高亮 + `+` 角标，右侧视图展开显示 |
| 删除积木/脚本（Removed） | `--aw-diff-removed`（红色） | 半透明删除线样式 + `-` 角标，左侧视图保留显示 |
| 逻辑/参数修改（Modified） | `--aw-diff-modified`（黄色） | 高亮变更槽位，悬停展示旧值与新值对比浮层 |
| 仅 `@pos(x, y)` 位移（Position-Only） | 中性弱化灰框 | 默认折叠为顶部“仅位置变更”弱提示标签，不计入逻辑冲突计数 |

## 7. 3-Way 合并冲突解决契约

当 `git_merge` 返回 `status: "conflict"` 时：

- **文件级划分**：`project.meta.json` 与 `sprite.json` 按 JSON 字段级 3-way 合并；`code.scratchdsl` 按顶级脚本块与语句块级 3-way 合并，禁止在单行 JSON 上留存破坏结构的冲突标记供用户手改。
- **冲突记录**：若两侧同时修改同一积木的参数、同一角色属性或删除/修改竞争，UI 并排展示 `Base`、`Ours`、`Theirs` 三栏可视化积木视图，并提供“保留我方”、“采用对方”、“同时保留（重排 `@pos`）”与“在 DSL 中手动编辑”四种裁决。
- **闭环校验**：所有冲突标记消除后，必须先通过 `oneblock-ir` 解析校验（零 `E_SYNTAX` / `E_DANGLING_PTR`），才允许完成合并提交。

## 8. 国内网络友好远端同步策略

- **直连优先**：默认内置 Gitee 与 AtomGit HTTPS 端点探测，国内网络直连推拉，无需额外加速层。
- **用户可控代理**：在设置面板支持配置 HTTP / SOCKS5 代理地址，并可按远端主机名单独开关；代理参数仅作为运行时请求配置传递给 `git_sync_remote`，不篡改全局系统环境。
- **OS Keychain 凭据托管**：个人访问令牌（PAT）与密码强制写入操作系统钥匙串（macOS Keychain / Windows Credential Manager / Linux Secret Service），严禁明文写入 `.git/config`、`.agentwarp/` 或任何日志。
