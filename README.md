# AgentWarp 官方文档站

基于 VitePress 构建的 AgentWarp 官方文档站，共包含 **20 篇文档**（首页 + 10 篇按使用时间线编排的使用手册 + 8 篇工程级开发指南 + 1 篇 OneBlock 开放协议概览），并配置了 GitHub Pages 自动编译部署工作流。

## 目录结构

- `docs/index.md`：首页与阅读指引
- `docs/guide/`（10 篇）：按真实使用时间线编排的使用手册（安装启动、工作台与专注模式、日常创作、AI 模型配置、AI 编程、矢量工坊、AI 自写拓展与 Stage Use、Git 协作、插件/Skills/打包、排障与术语）
- `docs/dev/`（8 篇）：工程开发规范（逐步 Rust 替换路线图、Tauri IPC 契约、原版源码 UI 改造点、Scratch-IR EBNF、Git 解构 Schema、Liunium 与 Ghost Blocks、插件/端侧模型/`oneblock-cc`、仓库协作测试）
- `docs/oneblock/overview.md`：OneBlock `/oneblock/v1` 开放协议概览与独立协议站入口

## 本地预览与校验

```bash
npm install
npm run docs:dev
npm test
VITEPRESS_BASE=/agentwarp-docs/ npm run docs:build
```
