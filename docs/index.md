---
layout: home

hero:
  name: AgentWarp
  text: 为图形化创作打造的专业工作台
  tagline: 基于 TurboWarp 源码与原生 VS Code 布局骨架，结合逐步 Rust 替换内核、Liunium 智能体与可控的 Git 工程流。
  image:
    src: /logo.png
    alt: AgentWarp
  actions:
    - theme: brand
      text: 按时间线阅读使用手册
      link: /guide/getting-started
    - theme: alt
      text: 查阅工程开发指南
      link: /dev/roadmap
    - theme: alt
      text: 了解 OneBlock 协议
      link: /oneblock/overview

features:
  - title: 原生 VS Code 骨架与 Token 皮肤
    details: 统一 8 区域多面板工作台与一键专注模式，通过语义化 CSS Token 自由切换 Dark Modern、Light Modern 与经典配色。
  - title: Ghost Blocks 与分屏 DSL
    details: 独立低延迟补全通道配合 Block-LSP 符号感知与无头 VM 试运行，支持 Tab 采纳与积木/code.scratchdsl 左右分屏联动。
  - title: AI 自写拓展与 Stage Use
    details: 支持自主编写 TypeScript 拓展、沙盒热重载自愈排错，以及面向舞台画面的视觉感知与自动化交互测试。
  - title: Paper.js AI 矢量工坊
    details: 覆盖文生 SVG、框选局部语义重绘、抠图与 Potrace 位图转矢量，以及 4–8 帧连续动作序列自动入库。
  - title: 解构目录与可视化 Git 协作
    details: 以确定性目录与 MD5 去重素材取代黑盒 .sb3，提供多泳道 Commit Graph、Visual Block Diff 与三选一合并冲突处理。
  - title: 逐步 Rust 替换与 oneblock-cc
    details: 按 Stage 0 至 Stage 5 渐进式以 Rust 升级工程内核、双轨运行时与画布，并通过 OneBlock 协议与原生编译器向多端延伸。
---

## 阅读指引

你可以根据当前的使用或开发目标，从以下入口开始浏览。

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; margin-top: 20px;">

<PlainCard eyebrow="USER GUIDE" title="使用手册（10 篇时间线）">

使用手册按真实使用顺序编排：从 [认识 AgentWarp 与安装启动](/guide/getting-started)、[工作台布局与专注模式](/guide/workspace-and-themes) 和 [配置 AI 模型](/guide/model-setup) 开始，逐步深入 AI 编程、矢量工坊、自写拓展、Git 协作与多端打包。

</PlainCard>

<PlainCard eyebrow="DEVELOPER" title="工程开发指南（8 篇规范）">

开发指南面向参与源码改造与模块实现的协作者，涵盖 [开发路线图与逐步 Rust 替换策略](/dev/roadmap)、[Tauri IPC 契约](/dev/architecture)、[Scratch-IR EBNF 规范](/dev/scratch-ir-dsl) 与 [Liunium 智能体架构](/dev/agent-and-ghost-blocks)。

</PlainCard>

<PlainCard eyebrow="OPEN PROTOCOL" title="OneBlock 开放协议">

OneBlock `/oneblock/v1` 将编辑器与外部 AI 工具彻底解耦。本站提供 [OneBlock 开放协议概览](/oneblock/overview)，完整传输与动作细则由独立协议站维护。

</PlainCard>

</div>

::: info 版本与适用范围
本文档站作为 AgentWarp 的单一事实来源持续同步。涉及 Stage 3 及之后的智能体进阶能力、端侧 0.5B 模型与 `oneblock-cc` 原生编译器将按路线图门禁分阶段交付。
:::
