---
layout: home

hero:
  name: AgentWarp
  text: 为图形化创作打造的专业工作台
  tagline: 结合 TurboWarp 运行引擎、VS Code 式多面板布局与可控的智能辅助，让个人创作与团队协作更加清晰高效。
  image:
    src: /logo.png
    alt: AgentWarp
  actions:
    - theme: brand
      text: 浏览使用手册
      link: /guide/what-is-agentwarp
    - theme: alt
      text: 查阅开发指南
      link: /dev/roadmap
    - theme: alt
      text: 了解 OneBlock
      link: /oneblock/overview

features:
  - title: 多面板工作区
    details: 工作区将文件管理、积木画布与对话辅助面板整合在同一界面中，帮助你保持清晰的创作节奏。
  - title: 行内智能补全
    details: 编辑积木脚本时，系统会在光标旁提供可预览的后续逻辑建议，按下 Tab 键即可采纳。
  - title: 造型与动画辅助
    details: 通过自然语言描述外观与动作，可以快速生成适配角色的矢量造型与基础帧序列。
  - title: 目录化工程与差异对比
    details: 作品以清晰的文本与素材目录保存，方便使用版本管理工具查看每次修改的具体位置。
  - title: 可切换的模型与沙箱插件
    details: 你可以按需切换本地或云端模型，并在受控的沙箱环境中加载经过授权的扩展插件。
  - title: 预留开放协议接口
    details: 内置对 OneBlock 开放协议的支持入口，便于外部脚本或辅助工具安全地与编辑器通信。
---

## 阅读指引

你可以根据当前的使用或开发目标，从以下入口开始浏览。

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; margin-top: 20px;">

<PlainCard eyebrow="USER GUIDE" title="使用手册">

使用手册面向首次接触 AgentWarp 的创作者，覆盖界面导航、智能补全与日常保存流程。建议从 [认识 AgentWarp](/guide/what-is-agentwarp) 开始，再按 [快速入门](/guide/quick-start) 完成第一个工程；遇到术语时可查阅 [常见问题与术语表](/guide/faq)。

</PlainCard>

<PlainCard eyebrow="DEVELOPER" title="开发指南">

开发指南面向参与架构设计与模块实现的协作者，系统说明各子系统的职责与边界。请先浏览 [开发路线图](/dev/roadmap) 与 [整体架构说明](/dev/architecture)，再按需阅读 [Scratch-IR 中间表示规范](/dev/scratch-ir-dsl) 与 [协作规范与测试流程](/dev/contributing)。

</PlainCard>

<PlainCard eyebrow="OPEN PROTOCOL" title="开放协议">

开放协议部分介绍外部工具与编辑器交互的标准定位。OneBlock 协议由独立站点维护，本站点仅提供概念性说明，详情请参阅 [OneBlock 开放协议概览](/oneblock/overview)。

</PlainCard>

</div>

::: info 版本与适用范围
本文档站持续同步 AgentWarp 的核心设计与使用流程。部分涉及智能模型、插件沙箱与外部协议的功能处于迭代完善阶段，具体行为以当前发布版本为准。
:::
