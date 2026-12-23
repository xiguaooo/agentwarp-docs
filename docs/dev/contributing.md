# 工程仓库规范、本地构建与协作测试

本文档规定 AgentWarp 主应用仓库与文档仓库的开发环境要求、分支策略、`scratch-blocks` 源码核验铁律、真实冒烟测试清单、Docs-First PR 流程及 VitePress 文档构建命令。

## 1. 应用开发环境要求

| 工具 | 最低版本要求 | 用途说明 |
| --- | --- | --- |
| Node.js | `22+` | 构建改造版 `turbowarp-gui` 与运行前端测试 |
| pnpm | `12+` | 工作区包管理与锁文件一致性 |
| Rust / Cargo | `stable`（最新稳定版） | 编译 `sb3-core`、`oneblock-ir` 与 Tauri 2 宿主 |
| Tauri CLI | `2.x` | 桌面端开发热重载、打包与签名 |
| `.NET` SDK | `11` | 编译与调试 `Liunium v0.1.0` / `LiuniumAgent v0.1.0` sidecar |
| Git | `2.40+` | 分支管理与 CLI 集成回退测试 |

可选工具：导出原生 C++ 产物测试时需安装 CMake `3.25+` 与 C++17 编译器；端侧模型验证需安装对应推理运行时。

## 2. 仓库布局与分支策略

```text
agentwarp/
  apps/
    desktop/                # Tauri 2 Rust 宿主 (src-tauri/)
    gui/                    # 上游 turbowarp-gui 源码改造 (分支: feat/agentwarp-ui)
  crates/
    sb3-core/               # .sb3 解包/打包、MD5 去重与孤儿 GC
    oneblock-ir/            # Scratch-IR AST、DSL 解析/格式化与诊断
    oneblock-cc/            # Python+pygame / C++ + Raylib 原生编译器
  services/
    liunium/                # .NET 11 Headless Agent 内核与 ToolHost
  tests/
    fixtures/               # 真实脱敏 .sb3 样本与往返基准集
```

- **上游分支策略**：`turbowarp-gui` 改造提交集中于 `feat/agentwarp-ui`，定期 `rebase` 或受控合并上游安全/兼容性修复。每次合并必须重新运行 Stage 0 与 Stage 1 冒烟验证。
- **禁令**：严禁向主分支提交 `replaceAll` 构建注入脚本、大体积模型权重或包含个人 Token 的配置文件。

## 3. `scratch-blocks` 强制源码核验规则

`scratch-blocks` 基于 `2016–2018` 年代的 Blockly 分叉，其内部 API（如 `renderDraw_`、`previousConnection`、`WorkspaceSvg` 坐标变换、事件冒泡与 Undo 事务）与现代 Google Blockly v10+ 存在显著差异。

因此，任何涉及以下改动的 PR **必须附带源码核验记录**：

- Ghost Blocks SVG 覆盖层、几何吸附或 C-Block 包围盒拉伸；
- `Tab` / `Esc` Capture 阶段键盘拦截；
- `Visual Block Diff` 只读工作区渲染；
- 自定义主题颜色重绘。

禁止仅凭现代 Blockly 文档猜测 API 签名；必须先打开本地实际安装的 `scratch-blocks` 源码确认函数名、参数顺序与副作用。

## 4. 真实冒烟测试清单（零 Mock 门禁）

每个阶段合入主干前，至少在本地执行并通过以下真实端到端检查（禁止用 Mock 返回值替代）：

- [ ] **离线启动**：断开网络启动 Tauri 桌面端，主窗口在无控制台未捕获异常下进入可交互态。
- [ ] **真实积木与舞台**：新建项目，拖放真实 Scratch 积木并点击绿旗，验证舞台角色移动、造型切换与声音输出。
- [ ] **`.sb3` 导入/导出往返**：导入外部真实 `.sb3` 文件，编辑后导出，再用原版 TurboWarp 桌面端打开验证无报错与资产缺失。
- [ ] **解构目录与确定性保存**：连续两次保存未修改工程，`project.meta.json`、`sprite.json` 与 `code.scratchdsl` 字节哈希完全一致。
- [ ] **皮肤与布局持久化**：切换 `Dark Modern` / `Light Modern` / `TurboWarp Classic` 与 Focus Mode，重启应用后状态与尺寸按 Schema 恢复。
- [ ] **Git 闭环（Stage 2+）**：完成修改、提交、查看 `Commit Graph`、`Visual Block Diff` 与一次真实双分支合并冲突裁决。
- [ ] **Agent 与回滚（Stage 3+）**：验证 `liunium_status` 就绪、SSE `after_seq` 断线重放、2-Tick Dry-Run 拦截幻觉脚本以及 `CheckpointDiff` SHA-256 回滚。

## 5. Docs-First PR 协作流程

1. **先改规范**：涉及新 IPC 命令、DSL 语法、JSON Schema、权限枚举或 UI 区域尺寸的变更，先在对应 `dev/` 文档提交草案 PR。
2. **契约评审**：维护者核对是否与 [开发路线图与逐步 Rust 替换策略](/dev/roadmap) 阶段边界一致、是否引入不必要耦合。
3. **实现与测试**：文档合入后提交代码 PR，并在 PR 描述中引用对应规范章节与真实冒烟测试结果截图/日志。
4. **收口更新**：如实现中发现上游 `scratch-blocks` 或 `.NET 11` 边界约束与原设计不同，在同一 PR 内同步修正文档。

## 6. Conventional Commits 规范

所有提交信息遵循 `<type>(<scope>): <subject>` 格式：

- `feat`：新增阶段能力（如 `feat(oneblock-ir): support @raw expression passthrough`）
- `fix`：修复缺陷（如 `fix(ghost-blocks): restore c-block height on esc`）
- `docs`：仅文档变更（如 `docs(dev): update tauri ipc error enum`）
- `refactor`：不改变外部行为的重构
- `test`：新增或修正回归测试/真实 `.sb3` 夹具
- `chore`：构建、依赖或 CI 配置维护

禁止使用模糊提交标题（如 `update`、`fix bug`、`wip`）。

## 7. 文档仓库（VitePress）常用命令

在文档仓库根目录执行以下命令进行本地预览、校验与生产构建：

```bash
# 安装依赖
npm install

# 启动本地 VitePress 热重载服务
npm run docs:dev

# 运行链接检查、语法与自动化测试
npm test

# 按 GitHub Pages 子路径执行生产构建
VITEPRESS_BASE=/agentwarp-docs/ npm run docs:build
```

提交文档 PR 前注意事项：

- 尖括号占位符（如 `<Name>`、`<T>`、`<md5>`）必须置于反引号或 fenced code block 内，防止 VitePress/Vue 模板编译器将其误解析为 HTML 组件。
- 站内链接仅允许指向已登记的规范路径（例如 `/dev/architecture`、`/guide/getting-started`、`/oneblock/overview`），严禁使用相对猜路径。
- 保持工程化中文表述，严禁加入 Emoji 或无依据的宣传用语。
