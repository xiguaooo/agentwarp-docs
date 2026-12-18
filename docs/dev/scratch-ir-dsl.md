# Scratch-IR 与 DSL 规范

本文档定义 `Scratch-IR` 的双向无损转换流水线、Python 风格 `code.scratchdsl` 语法规则、元数据保留策略以及防止模型幻觉的 Opcode 白名单校验机制。

## 设计背景：为什么不能直接向 AI 发送 `project.json`

将底层 `project.json` 转换为可读的中间表示层，可以大幅降低上下文体积并减少大模型生成错误积木的概率。

Scratch 原始的 `project.json` 面向虚拟机反序列化设计，而非面向人类阅读或语言模型推理。直接将其作为提示词或版本管理文件会带来三个明显问题：

1. **上下文膨胀**：一个普通的跳跃小游戏包含数百个积木节点，每个积木都带有冗长的随机哈希 ID、`next` / `parent` 双向指针、`shadow`、`topLevel` 等结构字段，体积可达数万字符。
2. **结构易碎**：修改单个控制块嵌套关系时，模型需要同时维护多个随机 ID 的双向引用，极易出现断链、循环引用或孤儿积木。
3. **幻觉高发**：模型在缺少明确语法约束的情况下，容易把其他编程语言的写法或不存在的 Scratch opcode 写入 JSON，导致项目无法加载。

`Scratch-IR` 提供了一套简洁的 Python 风格文本表示（`code.scratchdsl`），把视觉积木的结构忠实映射为清晰的缩进语法，同时确保与 `project.json` 之间的无损往返转换。

## 双向无损转换流水线

统一的抽象语法树（AST）将 JSON 结构与文本语法解耦，确保编译和反编译两个方向遵守同一套语义规则。

```text
+---------------+    反编译     +-----------+    格式化     +-------------------+
|  project.json | -----------> |           | -----------> |                   |
|  (TurboWarp)  |              | Scratch-IR|              |  code.scratchdsl  |
|               | <----------- |    AST    | <----------- |  (Python 风格文本) |
+---------------+     编译     +-----------+     解析     +-------------------+
                                     |
                                     v
                           [ Opcode 白名单校验 ]
                           [ 坐标与注释完整性检查 ]
```

| 阶段 | 输入 | 输出 | 核心保障 |
| --- | --- | --- | --- |
| JSON 解析 | `project.json` 单角色 blocks 表 | `Scratch-IR AST` | 还原积木链顺序、输入槽位、影子积木与变量引用 |
| DSL 格式化 | `Scratch-IR AST` | `code.scratchdsl` | 固定缩进、键序与元数据注解位置，保证输出确定 |
| DSL 解析 | `code.scratchdsl` | `Scratch-IR AST` | 识别语法错误与行号，供编辑器与 AI 修正 |
| 白名单校验 | `Scratch-IR AST` | 校验结果或结构化错误 | 拦截不在当前项目允许集合内的积木 opcode |
| JSON 编译 | `Scratch-IR AST` | `project.json` 单角色 blocks 表 | 重建合法的 `next`、`parent`、`topLevel` 与确定性 ID |

## `project.json` 与 `code.scratchdsl` 对比示例

对比原始 JSON 与等价 DSL，可以直观看出 `Scratch-IR` 如何保留完整语义并去除冗余噪声。

### 原始 `project.json` 片段

```json
{
  "b_001": {
    "opcode": "event_whenflagclicked",
    "next": "b_002",
    "parent": null,
    "inputs": {},
    "fields": {},
    "shadow": false,
    "topLevel": true,
    "x": 120,
    "y": 80
  },
  "b_002": {
    "opcode": "control_forever",
    "next": null,
    "parent": "b_001",
    "inputs": {
      "SUBSTACK": [2, "b_003"]
    },
    "fields": {},
    "shadow": false,
    "topLevel": false
  },
  "b_003": {
    "opcode": "motion_movesteps",
    "next": null,
    "parent": "b_002",
    "inputs": {
      "STEPS": [1, [4, "10"]]
    },
    "fields": {},
    "shadow": false,
    "topLevel": false
  }
}
```

### 等价的 `code.scratchdsl`

```python
@pos(120, 80)
@note("主循环：持续向前移动")
when green_flag:
    forever:
        move_steps(10)
```

在相同逻辑下，文本体积减少约 75%，嵌套关系通过 4 空格缩进直接表达，不再暴露随机 ID 与双向链表指针。

## 元数据保留规则（`@pos` 与 `@note`）

显式元数据注解可以确保代码在文本与图形工作区之间来回转换时，不会丢失画布排版或开发者注释。

### 坐标注解 `@pos(x, y)`

- 每个顶层积木栈（`topLevel: true`）在 DSL 中必须附带 `@pos(x, y)` 注解，记录其在 `scratch-blocks` 工作区中的起始坐标。
- `x` 与 `y` 统一取整数或按确定性规则截断至约定小数位，避免浮点微差造成无效 Diff。
- 如果 AI 新增一段顶层脚本且未显式指定 `@pos`，编译器自动将其放置在现有脚本下方并留出固定垂直间距（例如 `+180` 像素），避免与旧积木重叠。

### 注释注解 `@note("...")`

- `@note("...")` 对应 Scratch 工作区中的积木注释（comment）内容。
- 注释紧邻其附着的积木行上方或顶层帽子积木上方书写。
- 若原注释包含关联宽高或折叠状态，附加元数据在 `sprite.json` 的注释索引表中按稳定 ID 保存，避免污染 DSL 正文。

## Opcode 白名单校验机制

Opcode 白名单可以在编译前拦截不存在或未启用的积木指令，是防止 AI 幻觉进入项目文件的核心防线。

```text
DSL / AI 输出 -> 语法解析为 AST -> 提取每个节点的 opcode
                                         |
                    +--------------------+--------------------+
                    |                                         |
             在白名单集合内                              不在白名单集合内
                    |                                         |
                    v                                         v
             继续编译为 JSON                        拒绝写入并输出错误报告
                                                    (行号 / 非法指令 / 相近建议)
```

### 白名单构成

1. **Scratch 核心积木集**：涵盖事件、控制、运动、外观、声音、侦测、运算、变量与列表的标准 opcode。
2. **已启用扩展积木集**：根据 `project.meta.json` 中声明的扩展列表动态合并对应扩展的 opcode（例如画笔 `pen_*` 或音乐 `music_*`）。
3. **自定义积木（Procedures）**：从当前角色的 `procedures_prototype` 定义中动态提取合法调用签名。

### 错误报告格式

当校验失败时，转换器不执行静默跳过或猜测替换，而是返回包含精确位置与修复建议的结构化错误：

```json
{
  "code": "E_UNKNOWN_OPCODE",
  "severity": "error",
  "file": "sprites/Hero/code.scratchdsl",
  "line": 5,
  "column": 9,
  "symbol": "move_forward",
  "message": "未识别的积木指令 'move_forward'。",
  "suggestions": ["move_steps", "change_x_by"]
}
```

## 往返确定性不变量与测试策略

严格的确定性不变量可以保证 `Scratch-IR` 转换器在长期演进中不会意外破坏既有项目。

### 必须满足的不变量

- **幂等性**：对任意合法项目 $P$，执行两次连续的 `project.json -> DSL -> project.json` 转换后，归一化语义树完全一致。
- **文本稳定**：未修改 AST 时，重复执行格式化生成的 `code.scratchdsl` 逐字节完全一致。
- **未知字段保真**：遇到暂未映射到 DSL 语法糖的扩展字段或特殊属性时，以标准回退形式（如 `@raw(...)`）无损透传，禁止静默丢弃。
- **引用完整性**：编译产物中所有 `next`、`parent`、`inputs` 指针必须闭合，不存在悬空 ID 或循环链表。

### 自动化测试策略

1. **语料库往返测试**：维护覆盖基础积木、嵌套循环、克隆、自定义积木、注释与常见扩展的 `.sb3` 测试集，每次修改转换器均自动执行往返比对。
2. **负样本白名单测试**：构造包含拼写错误 opcode、未启用扩展与非法参数类型的 DSL 片段，断言校验器能准确拦截并给出预期错误码。
3. **确定性快照测试**：在 CI 中验证相同输入在 macOS、Windows 与 Linux 上生成的 `code.scratchdsl` SHA-256 哈希一致。

## 下一步阅读

- 了解 DSL 文件如何组织进项目目录：[Git 目录解构与可视化对比](/dev/git-deconstruction)
- 查看 AI 如何在修改前使用白名单与快照：[AI Agent 核心与 Ghost Blocks](/dev/agent-core)
