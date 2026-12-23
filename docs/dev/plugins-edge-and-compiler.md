# 插件沙箱、Skills、端侧模型与 oneblock-cc

本文档定义 AgentWarp 的双轨插件架构、权限枚举与执行隔离、Skills 技能系统、三款 ~0.5B 端侧垂直模型的量化层级，以及 `oneblock-cc` 原生编译管线与指令降级策略。

## 1. 双轨插件架构

AgentWarp 严格区分**工作台扩展（IDE Plugin）**与**积木能力扩展（Block Extension）**两条轨道，禁止混用权限模型或生命周期。

### 1.1 IDE Plugin（工作台插件）

用于扩展编辑器界面、命令面板、自定义视图、Git 提供者或诊断工具。

```json
{
  "id": "com.example.sprite-inspector",
  "name": "Sprite Inspector",
  "version": "1.0.0",
  "engine": ">=0.1.0",
  "main": "./dist/index.js",
  "contributes": {
    "views": [
      { "id": "spriteInspector", "location": "primarySidebar", "title": "属性审计" }
    ],
    "commands": [
      { "id": "spriteInspector.run", "title": "审计当前角色" }
    ],
    "keybindings": [
      { "command": "spriteInspector.run", "key": "Ctrl+Shift+I" }
    ]
  },
  "activationEvents": ["onCommand:spriteInspector.run", "onView:spriteInspector"]
}
```

- **生命周期**：`activate(ctx)` → 运行态（通过受控 API 访问工作区与主题 Token）→ `deactivate()`（强制回收事件监听与定时器）。

### 1.2 Block Extension（积木扩展）与权限沙箱

积木扩展直接影响 `scratch-vm` 执行，按信任级别分为 **沙箱模式（Sandboxed，默认）** 与 **非沙箱模式（Unsandboxed，需显式审批）**。

权限声明 Schema 使用以下精确枚举：

```ts
export type HardwarePermission =
  | "hardware:none"
  | "hardware:camera"
  | "hardware:microphone"
  | "hardware:serial"
  | "hardware:ble"
  | "hardware:gamepad";

export type NetworkPermission =
  | "network:none"
  | "network:localhost"
  | "network:https_allowlist"
  | "network:any";

export type FsPermission =
  | "fs:none"
  | "fs:project_read"
  | "fs:project_write"
  | "fs:user_selected";

export interface ExtensionPermissionManifest {
  trustLevel: "sandboxed" | "unsandboxed";
  hardware: HardwarePermission[];
  network: NetworkPermission[];
  networkAllowlist?: string[];
  fs: FsPermission[];
}
```

- **沙箱执行**：运行于隔离 Worker/iframe，默认仅允许 `hardware:none`、`network:none`、`fs:none`；无法访问宿主 DOM、`window.parent` 与 Tauri IPC。
- **非沙箱执行**：仅在用户确认权限清单并记录至 `Governance` 审计日志后启用；每次触发 `fs:project_write`、`hardware:serial` 或 `network:any` 仍受宿主 `PathGuard` 与系统级权限对话框双重约束。

## 2. Skills 系统与 `/skill-creator`

Skills 将高频工程流程封装为可版本化、可共享的声明式技能包（目录含 `SKILL.md`、输入/输出 schema 与可选脚本）。

- **`/skill-creator` 工作流**：开发者在 Agent 对话或命令面板调用 `/skill-creator`，输入目标任务与示例；Agent 自动生成最小权限的 `SKILL.md` 规范、参数校验规则与回归测试用例。
- **自动适配器生成（Auto-Adapter Generation）**：当接入新外部工具或 MCP 服务时，系统解析其 OpenAPI/JSON Schema 描述并自动生成受控适配器，经 `ToolHost` 注册后供 `LiuniumAgent` 按需加载。
- 用户侧用法见 [插件、Skills 与原生导出](/guide/plugins-skills-and-export)。

## 3. 三款 ~0.5B 端侧垂直模型

为实现离线低延迟补全与轻量隐私场景推理，AgentWarp 规划三款垂直微调端侧模型，并提供 **Standard** 与 **Lite** 两个量化层级：

| 垂直任务 | 基座模型 | Standard 层级 | Lite 层级 | 典型延迟目标 |
| --- | --- | --- | --- | --- |
| Scratch FIM（积木行内补全） | `Qwen2.5-Coder-0.5B` | `Q8_0` GGUF / `FP16` ONNX | `Q4_K_M` GGUF / `INT4` ONNX | `< 180ms` 首字 |
| NL2Scratch（自然语言转 DSL） | `Qwen2.5-Coder-0.5B` | `Q8_0` GGUF / `FP16` ONNX | `Q4_K_M` GGUF / `INT4` ONNX | `< 600ms` 整段 |
| Multimodal SVG（草图/参考图转矢量造型） | `SmolVLM-500M`（轻量档）/ `Qwen2.5-VL-3B`（增强档） | `Q8_0` / `FP16`（`Qwen2.5-VL-3B`） | `Q4_K_M` / `INT4`（`SmolVLM-500M`） | `< 2.5s` 单图 |

- **部署约束**：端侧模型通过 `ModelHealthRegistry` 统一管理生命周期；显存/内存不足时自动回退至 Lite 档位或提示切换至用户配置的云端端点。
- **质量门禁**：端侧 FIM 与 NL2Scratch 输出同样强制经过 Block-LSP 符号校验与 2-Tick Dry-Run，禁止因小模型参数量小而跳过防幻觉检查。

## 4. `oneblock-cc` 原生编译管线

`oneblock-cc` 是 AgentWarp 与 OneBlock 生态共用的原生导出编译器（协议入口见 [OneBlock 协议总览](/oneblock/overview)）。

```text
.sb3 / 解构目录
       |
       v
OneBlock IR (确定性控制流、类型标注与扩展降级表)
       |
       +---> Python 后端: 生成 Python 3 + pygame 工程 + PyInstaller 可执行包
       |
       +---> C++ 后端:    生成 C++17 + Raylib + OBValue 30 FPS 协作调度器 -> 原生二进制
```

### 4.1 `OBValue` 与 30 FPS 协作调度器

Scratch 的变量是弱类型动态值（数值/字符串/布尔混合），且多个 `forever` 脚本在同一帧内按协作式 yield 并行推进。C++ 后端提供：

- **`OBValue` 运行时类型**：精确还原 Scratch 的数字/字符串隐式转换、空值比较与 `NaN` 容错语义。
- **30 FPS 协作调度器**：将每个 hat 脚本编译为无栈/轻量状态机协程，每帧按固定时间片轮询所有就绪脚本直至全部触及 `yield` 点（如循环尾部、`wait`、`say_for_secs`），最后统一驱动 `Raylib` 渲染与音频混合。

### 4.2 四种扩展降级策略（Lowering Strategies）

在将 `.sb3` 扩展积木降低至 `OneBlock IR` 时，编译器按能力矩阵对每个 opcode 执行显式策略：

| 策略 | 含义 | 编译期行为 | 典型示例 |
| --- | --- | --- | --- |
| `BLOCK` | 阻断导出 | 报错终止编译，提示用户移除或替换为受支持积木 | 依赖浏览器私有 DOM 的未适配扩展 |
| `LOWER` | 语义降级 | 展开为等价基础 IR 指令序列或标准库调用 | `pen` 画笔基础绘图、标准数学扩展 |
| `STUB` | 桩函数替代 | 生成带显式警告日志的空操作/默认返回值，保持其余逻辑可运行 | 仅用于调试埋点的可选扩展积木 |
| `BRIDGE` | 宿主桥接 | 通过原生 FFI/IPC 桥接至本地驱动或外部运行时服务 | 串口硬件控制、本地音频/推理桥接 |

所有降级决策都会写入导出目录的 `lowering-report.json`，确保导出产物行为透明可审计。
