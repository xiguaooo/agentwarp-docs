# Scratch-IR DSL 设计（双向无损编译器）

> **一句话核心**：AI 读不懂又臭又长的 `project.json`，所以我们设计了一套 Python 风格的 `Scratch-IR` 文本语言，让它和积木之间做到**双向无损翻译**。

## 为什么 AI 面对原始 `project.json` 会崩溃？

Scratch 的 `.sb3` 解压后，核心逻辑全在一个叫 `project.json` 的文件里。直接把 `project.json` 喂给大模型，有三个致命问题：

1. **废话太多，上下文爆炸**：一个中等复杂的小游戏，`project.json` 动辄几万行。仅仅是“当绿旗被点击 -> 移动 10 步”，在 JSON 里就要占掉几十行。
2. **满屏乱码 ID 和指针**：每块积木都有一串随机 ID（比如 `"aB3$k9!xP2"`），积木之间靠 `parent`、`next` 指针和嵌套的 `inputs` / `fields` / `shadow` 串成链表。AI 只要算错一个指针，整个脚本就废了。
3. **极易产生幻觉**：大模型写 JSON 时经常漏掉括号、写错字段层级，甚至凭空捏造 Scratch 里根本不存在的积木名（Opcode）。

---

## 解决方案：Python 风格的 `Scratch-IR`

我们在中间加了一层 **Scratch-IR（Intermediate Representation，中间表示）**，长相非常接近 Python 代码。

### 积木 vs `Scratch-IR` 直观对比

左边是你在 Scratch 里拖出来的积木，右边是 `Scratch-IR` 里的文本表示（`code.scratchdsl`）：

```text
积木界面：                          Scratch-IR 文本 (code.scratchdsl)：
┌─────────────────────────┐
│ 当 ⚑ 被点击              │        @pos(120, 80)
└─────────────────────────┘        @note("角色开局初始化并巡逻")
┌─────────────────────────┐        def on_green_flag():
│ 重复执行                  │            set_x(0)
│   ┌───────────────────┐ │            set_y(0)
│   │ 移动 (10) 步       │ │            forever:
│   │ 如果 <碰到边缘?> 那么│ │                move_steps(10)
│   │   ┌───────────────┐ │ │                if touching_edge():
│   │   │ 就反弹         │ │ │                    if_on_edge_bounce()
│   │   └───────────────┘ │ │
│   └───────────────────┘ │
└─────────────────────────┘
```

**看看差距有多大**：原本七八十行的嵌套 JSON，在 `Scratch-IR` 里只有 **10 行**，AI 一眼就能看懂逻辑，改起来也和写 Python 一样准！

---

## 双向无损的秘密：保留 `@pos` 和 `@note`

很多 DSL 方案的问题是“单程票”：JSON 转成代码很容易，但代码转回 JSON 时，**积木在画布上的位置乱了、开发者写的注释全丢了**。

`Scratch-IR` 在 Rust 后端里实现为**双向无损编译器**，关键在于注解（Annotations）：

- **`@pos(x, y)`**：记录每串积木（Top-level Hat Block）在工作区画布上的精确坐标。编译回 `project.json` 时，积木会原封不动地待在原来的位置，不会全堆在 `(0, 0)` 重叠在一起。
- **`@note("...")`**：保留积木上的便签注释（Comments）以及它挂载在哪块积木上。人写的注释、AI 补充的说明，来回转换都不会丢失。
- **元数据兜底**：对于无法用简洁代码表达的冷门底层属性（如部分监视器状态），由同目录下的 `sprite.json` 协同保存，确保往返转换（Round-Trip）100% 信息零丢失。

---

## Opcode 白名单（积木白名单）：堵死 AI 幻觉

大模型很喜欢“自作聪明”，比如在写 Scratch 代码时自己编一个 `teleport_to_mouse()` 或者 `motion_jump(50)`——看起来很合理，但 Scratch 虚拟机根本不认识。

我们在 Rust 端的 `Scratch-IR` 编译器里内置了严格的 **Opcode 白名单**：
1. 编译器维护一份完整的合法积木清单（包含 Scratch 原生积木 + 当前项目已启用的 TurboWarp 扩展积木）；
2. AI 生成或修改完 `code.scratchdsl` 后，必须先过一遍 `Scratch-IR` 解析校验；
3. 一旦发现不在白名单里的函数名或参数类型错误，编译器**立刻拦截并报错**，把具体的错误行号和合法替代建议返回给 Agent，让 AI 自己改对为止，绝不把坏数据写入前端 `scratch-vm`。
