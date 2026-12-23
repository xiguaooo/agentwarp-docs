import { defineConfig } from 'vitepress'

const base = process.env.VITEPRESS_BASE || '/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: 'AgentWarp 文档',
  description: 'AgentWarp 使用手册、工程开发指南与架构规范',
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}favicon.png` }],
    ['meta', { name: 'theme-color', content: '#14161a' }]
  ],

  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'AgentWarp',

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            noResultsText: '未找到相关内容，请尝试其他关键词。',
            resetButtonTitle: '清除搜索条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    nav: [
      { text: '首页', link: '/' },
      { text: '使用手册', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: '开发指南', link: '/dev/roadmap', activeMatch: '/dev/' },
      { text: '开放协议', link: '/oneblock/overview', activeMatch: '/oneblock/' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '使用手册（按使用时间线）',
          items: [
            { text: '01 认识 AgentWarp 与安装启动', link: '/guide/getting-started' },
            { text: '02 工作台布局、皮肤与专注模式', link: '/guide/workspace-and-themes' },
            { text: '03 日常创作：积木、造型、声音与调试', link: '/guide/daily-creation' },
            { text: '04 配置 AI 模型', link: '/guide/model-setup' },
            { text: '05 AI 编程：Ghost Blocks、分屏 DSL 与对话', link: '/guide/ai-coding' },
            { text: '06 AI 矢量工坊：绘图、重绘与逐帧动画', link: '/guide/ai-vector-studio' },
            { text: '07 进阶能力：AI 自写拓展、自愈调试与 Stage Use', link: '/guide/ai-extensions-and-stage-use' },
            { text: '08 目录化工程与可视化 Git 协作', link: '/guide/git-and-collaboration' },
            { text: '09 插件、Skills 与多端导出打包', link: '/guide/plugins-skills-and-export' },
            { text: '10 排障手册与术语词典', link: '/guide/troubleshooting-and-glossary' }
          ]
        }
      ],
      '/dev/': [
        {
          text: '开发指南（工程规范与逐步 Rust 替换）',
          items: [
            { text: 'D1 开发路线图与逐步 Rust 替换策略', link: '/dev/roadmap' },
            { text: 'D2 系统架构与 Tauri IPC 契约', link: '/dev/architecture' },
            { text: 'D3 UI 骨架、Token 皮肤与原版源码改造点', link: '/dev/ui-and-theming' },
            { text: 'D4 Scratch-IR 与 DSL 正式规范', link: '/dev/scratch-ir-dsl' },
            { text: 'D5 解构目录、Git 引擎与 Visual Block Diff', link: '/dev/git-deconstruction' },
            { text: 'D6 Agent 内核（Liunium）、Ghost Blocks 与防幻觉', link: '/dev/agent-and-ghost-blocks' },
            { text: 'D7 插件沙箱、Skills、端侧模型与 oneblock-cc', link: '/dev/plugins-edge-and-compiler' },
            { text: 'D8 工程仓库规范、本地构建与协作测试', link: '/dev/contributing' }
          ]
        }
      ],
      '/oneblock/': [
        {
          text: '开放协议',
          items: [
            { text: 'OneBlock 开放协议概览', link: '/oneblock/overview' }
          ]
        }
      ]
    },

    outline: {
      level: [2, 3],
      label: '本页内容'
    },

    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    lastUpdated: {
      text: '上次更新'
    },

    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换至浅色外观',
    darkModeSwitchTitle: '切换至深色外观',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '返回顶部',

    footer: {
      message: 'AgentWarp 官方文档 · 清晰、准确、易于查阅',
      copyright: 'Copyright © 2026 AgentWarp Contributors'
    }
  }
})
