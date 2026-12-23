# Scratch-IR 与 DSL 正式规范

本文档定义 AgentWarp 的无损中间表示管线、正式 EBNF 文法、核心 Opcode 映射表、确定性块 ID 生成规则、错误码字典与往返不变量。该规范由 Rust `oneblock-ir` crate 唯一实现，并作为 Git Diff、AI 编程（Ghost Blocks / Block-LSP）与 `oneblock-cc` 的共享契约。

## 1. 无损管线

```text
project.json (TurboWarp/Scratch 3.0)
        ^
        |  lower / lift (100% 字段保留 + @raw 透传)
        v
Scratch-IR AST (Rust 强类型抽象语法树)
        ^
        |  parse / format (确定性排序 + 4 空格缩进 + LF)
        v
sprites/<Name>/code.scratchdsl
```

管线承诺：任意合法 `project.json` 经 `project.json -> Scratch-IR AST -> code.scratchdsl -> Scratch-IR AST -> project.json` 往返后，执行语义、变量/列表引用、扩展声明与未知字段完全等价。

## 2. 正式 EBNF 文法

```ebnf
program        = { top_item } ;
top_item       = declaration | script | comment_line ;

declaration    = ( "var" | "list" | "broadcast" ) ident [ "=" literal ]
                 [ "@" "cloud" ] [ "@" "monitor" "(" kv_list ")" ] ";" ;

script         = { annotation } hat_header block_body ;
annotation     = pos_ann | note_ann ;
pos_ann        = "@pos" "(" signed_int "," signed_int ")" ;
note_ann       = "@note" "(" string_lit ")" ;

hat_header     = "@" opcode "(" [ arg_list ] ")"
               | "@custom.define" ident "(" [ param_list ] ")"
                 [ "warp" ] ;

block_body     = "{" { statement } "}"
               | { statement } ;

statement      = { note_ann }
                 ( c_block | simple_stmt | raw_stmt ) ;

c_block        = c_opcode "(" [ arg_list ] ")" "{" { statement } "}"
                 [ "else" "{" { statement } "}" ] ;

c_opcode       = "control.if_then"
               | "control.if_else"
               | "control.repeat"
               | "control.repeat_until"
               | "control.forever" ;

simple_stmt    = opcode "(" [ arg_list ] ")" ";"
               | "call" ident "(" [ arg_list ] ")" ";" ;

raw_stmt       = "@raw" "(" string_lit "," json_object ")" ";" ;

arg_list       = arg { "," arg } ;
arg            = [ ident "=" ] expr ;

expr           = reporter_call
               | shadow_lit
               | dropdown_lit
               | var_ref
               | list_ref
               | param_ref
               | "(" expr ")"
               | raw_expr ;

reporter_call  = opcode "(" [ arg_list ] ")" ;
raw_expr       = "@raw" "(" string_lit "," json_object ")" ;
shadow_lit     = "~" literal ;
dropdown_lit   = "#" ident ":" string_lit ;
var_ref        = "$" ident ;
list_ref       = "@" ident ;
param_ref      = "%" ident ;

param_list     = param { "," param } ;
param          = ( "num_str" | "bool" ) ident [ "=" literal ] ;

opcode         = ident "." ident ;
kv_list        = ident "=" literal { "," ident "=" literal } ;
literal        = number_lit | string_lit | bool_lit ;
bool_lit       = "true" | "false" ;
signed_int     = [ "-" ] digit { digit } ;
number_lit     = signed_int [ "." digit { digit } ] ;
ident          = ( letter | "_" ) { letter | digit | "_" | "-" } ;
string_lit     = '"' { escaped_char | any_char_except_quote } '"' ;
comment_line   = "//" { any_char_except_lf } "\n" ;
```

### 2.1 `@pos(x, y)` 与自动布局规则

- 当 DSL 显式包含 `@pos(x, y)` 时，解析器原样写入顶级脚本块坐标（精确到整数像素）。
- 当脚本省略 `@pos`（例如由 AI 或人工快速编写的新脚本）时，布局器按角色内已有脚本最大 `y` 值与前序估算高度执行 **`+180px` 垂直自动布局规则**，避免脚本堆叠重叠。

### 2.2 `@note("...")` 与 `@raw(...)` 透传

- `@note("...")` 对应 Scratch `comments` 节点，绑定至紧随其后的 hat 或 statement；多行文本统一转义为 `\n`。
- `@raw(opcode_str, json_payload)` 用于无损承载未建模的第三方扩展积木、特殊 `mutation` 属性或历史遗留非标准 shadow 结构。

### 2.3 DSL 示例

```text
var score = 0;
list history;

@pos(40, 40)
@note("主循环初始化")
@event.when_green_flag() {
    data.set_variable(variable=#VARIABLE:"score", value=~0);
    control.repeat(~10) {
        motion.move_steps(steps=~10);
        control.if_then(condition=sensing.touching_object(object=#TOUCHINGOBJECTMENU:"_edge_")) {
            motion.if_on_edge_bounce();
        }
    }
}

@custom.define jump(num_str height = 12) warp {
    motion.change_y_by(dy=%height);
}
```

## 3. 核心 Opcode 映射表

| DSL Opcode | Scratch 3.0 Opcode | 类型 | 关键输入/字段 |
| --- | --- | --- | --- |
| `event.when_green_flag` | `event_whenflagclicked` | Hat | 无 |
| `event.when_key_pressed` | `event_whenkeypressed` | Hat | `KEY_OPTION` (dropdown) |
| `event.when_broadcast_received` | `event_whenbroadcastreceived` | Hat | `BROADCAST_OPTION` (dropdown) |
| `control.if_then` | `control_if` | C-Block | `CONDITION`, `SUBSTACK` |
| `control.if_else` | `control_if_else` | C-Block | `CONDITION`, `SUBSTACK`, `SUBSTACK2` |
| `control.repeat` | `control_repeat` | C-Block | `TIMES`, `SUBSTACK` |
| `control.repeat_until` | `control_repeat_until` | C-Block | `CONDITION`, `SUBSTACK` |
| `control.forever` | `control_forever` | C-Block | `SUBSTACK` |
| `motion.move_steps` | `motion_movesteps` | Statement | `STEPS` |
| `motion.change_y_by` | `motion_changeyby` | Statement | `DY` |
| `motion.if_on_edge_bounce` | `motion_ifonedgebounce` | Statement | 无 |
| `looks.say_for_secs` | `looks_sayforsecs` | Statement | `MESSAGE`, `SECS` |
| `data.set_variable` | `data_setvariableto` | Statement | `VARIABLE` (field), `VALUE` |
| `data.add_to_list` | `data_addtolist` | Statement | `LIST` (field), `ITEM` |
| `sensing.touching_object` | `sensing_touchingobject` | Reporter(Boolean) | `TOUCHINGOBJECTMENU` |
| `operator.add` | `operator_add` | Reporter | `NUM1`, `NUM2` |
| `operator.gt` | `operator_gt` | Reporter(Boolean) | `OPERAND1`, `OPERAND2` |
| `sound.play_until_done` | `sound_playuntildone` | Statement | `SOUND_MENU` |

## 4. 三源 Opcode 白名单

`oneblock-ir` 解析与 Block-LSP 校验仅接受来自以下三个权威源合并后的 Opcode 白名单：

1. **内置核心集**：Scratch 3.0 / TurboWarp 内置 10 大积木分类（Motion、Looks、Sound、Events、Control、Sensing、Operators、Variables、Lists、My Blocks）完整枚举。
2. **已加载扩展集**：当前工程 `project.meta.json` 声明且已解析的扩展 `getInfo()` 返回的积木定义。
3. **项目本地自定义集**：当前角色 `code.scratchdsl` 内由 `@custom.define` 声明的 `proccode` 签名集合。

不在三源白名单内且未使用 `@raw(...)` 透传的 Opcode，一律触发 `E_UNKNOWN_OPCODE` 或 `E_MISSING_EXT`。

## 5. 确定性稳定 Block ID 生成规则

为消除重复序列化导致的无意义 Git Diff，所有未携带原始 ID 的新建或规范化积木均按以下规则生成稳定 ID：

```text
canonical_key = sprite_id + "|" + script_index + "|" + ast_path + "|" + opcode + "|" + normalized_inputs_hash
block_id      = "aw_" + base62(sha256(canonical_key)[0..12])
```

- 从 `.sb3` 首次解构时，优先保留原始 `block_id` 写入 IR；仅在新建积木、冲突合并重命名或 ID 撞车时触发确定性生成。
- `ast_path` 使用父子槽位索引（如 `0/SUBSTACK/2/CONDITION`），不依赖内存指针地址或随机 UUID。

## 6. 诊断错误码字典

| 错误码 | 级别 | 触发条件 | 恢复建议 |
| --- | --- | --- | --- |
| `E_SYNTAX` | Error | 括号未闭合、缺少分号、非法字面量或意外 Token | 检查报错行列号附近的语法分隔符 |
| `E_UNKNOWN_OPCODE` | Error | `opcode` 不在三源白名单内且未包裹 `@raw(...)` | 确认拼写、加载对应扩展或改用 `@raw` |
| `E_MISSING_EXT` | Error | 引用了扩展前缀积木，但 `project.meta.json` 未声明该扩展 | 在 `extensions` 中添加扩展 ID 与来源 |
| `E_INVALID_INPUT` | Error | 输入槽位类型不匹配（如将普通 Statement 放入 Boolean 槽位）或必填字段缺失 | 对照 Opcode 映射表补全参数与类型 |
| `E_DANGLING_PTR` | Error | `$var`、`@list`、`%param` 或 `next`/`parent` 指针指向不存在的声明或块 ID | 补齐声明或修复合并冲突中的悬空引用 |

## 7. 四条形式化往返不变量

`oneblock-ir` CI 回归套件对每个测试样本强制校验以下四条不变量：

1. **拓扑等价（Topology Equivalence）**：往返前后每个角色的脚本树节点集合、父子关系与 `SUBSTACK` 顺序完全同构。
2. **语义与数据等价（Semantic & Data Equivalence）**：所有变量/列表/广播/自定义积木名称、默认值、shadow 输入类型与 `warp` 标志位完全一致。
3. **幂等稳定性（Idempotent Fixed Point）**：对同一 AST 连续执行两次 `format(parse(format(ast)))`，输出的 `code.scratchdsl` 与 `project.json` 字节序列完全相等。
4. **未知内容零丢失（Lossless Unknown Preservation）**：原文件中任何未建模的扩展字段、`mutation` 属性或注释文本均通过 `@raw(...)` 或 `@note(...)` 完整往返，零静默丢弃。
