---
layout: home

hero:
  name: AgentWarp
  text: 把 AI 装进 Scratch 积木编辑器，像用专业软件一样做游戏
  tagline: 不用背晦涩的英文术语，一边拖积木一边让 AI 帮你补全逻辑、画角色、管版本。
  image:
    src: /logo.svg
    alt: AgentWarp Logo
  actions:
    - theme: brand
      text: 5 分钟快速上手
      link: /guide/quick-start
    - theme: alt
      text: 看团队开发路线
      link: /dev/roadmap
    - theme: alt
      text: OneBlock 简介
      link: /oneblock/overview

features:
  - icon: 🧩
    title: 像 VS Code 一样搭积木
    details: 左边管文件、中间拼积木、右边聊 AI，界面清爽顺手，告别满屏弹窗。
  - icon: 👻
    title: 幽灵积木自动补全
    details: 拖出一块“如果碰到边缘”，AI 马上在旁边灰字提示下一步该接什么，按一下 Tab 就生效。
  - icon: 🎨
    title: 说话就能画角色、做动画
    details: 告诉 AI“画一只像素风戴墨镜的橘猫”，自动生成矢量造型和走路帧，直接放进角色库。
  - icon: 📂
    title: 文件夹保存与红绿黄对比
    details: 作品不再是一坨打不开的压缩包，而是清晰的代码和素材文件夹，改了哪块积木一目了然。
  - icon: 🔌
    title: 随便换 AI 大脑与装插件
    details: 本地小模型、云端大模型随心切；官方和社区插件在安全沙箱里跑，不卡顿也不乱越权。
  - icon: 🌐
    title: 预留 OneBlock 开放接口
    details: 配合独立的 OneBlock 协议，让外部脚本或第三方 AI 工具也能安全联动编辑器。
---

# 三类人怎么逛这个文档站

不管你是第一次打开 AgentWarp 的同学，还是准备一起写代码的伙伴，按下面的路线直接走就行：

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-top: 20px;">

<PlainCard title="我想做游戏 / 学编程" icon="🎮" tone="indigo">

先看 [1 分钟看懂 AgentWarp](/guide/what-is-agentwarp)，再跟着 [5 分钟快速上手](/guide/quick-start) 跑通第一个作品。遇到不懂的词，随时翻 [常见问题与大白话词典](/guide/faq)。

</PlainCard>

<PlainCard title="我想参与团队开发" icon="🛠️" tone="amber">

先读 [从零重做的极速路线图](/dev/roadmap) 和 [整体架构大白话图解](/dev/architecture) 摸清全局，再按模块看 [积木翻译官：Scratch-IR 规范](/dev/scratch-ir-dsl) 与 [团队协作规矩与测试流程](/dev/contributing)。

</PlainCard>

<PlainCard title="我想了解外部接口" icon="⚡" tone="emerald">

OneBlock 协议由独立文档站专门维护；如果你想先了解它在 AgentWarp 里起什么作用，可以看 [OneBlock 开放协议简介](/oneblock/overview)。

</PlainCard>

</div>
