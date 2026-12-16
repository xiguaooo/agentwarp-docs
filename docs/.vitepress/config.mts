import { defineConfig } from 'vitepress'

const base = process.env.VITEPRESS_BASE || '/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: 'AgentWarp 文档站',
  description: '人人都看得懂的 AgentWarp 使用手册与团队开发指南',
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['meta', { name: 'theme-color', content: '#4f46e5' }]
  ],

  themeConfig: {
    logo: '/logo.svg',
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
            noResultsText: '没有找到相关内容，换个关键词试试？',
            resetButtonTitle: '清空搜索',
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
      { text: '使用说明书', link: '/guide/what-is-agentwarp', activeMatch: '/guide/' },
      { text: '团队开发', link: '/dev/roadmap', activeMatch: '/dev/' },
      { text: 'OneBlock 简介', link: '/oneblock/overview', activeMatch: '/oneblock/' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '使用说明书',
          items: [
            { text: '1 分钟看懂 AgentWarp', link: '/guide/what-is-agentwarp' },
            { text: '5 分钟快速上手', link: '/guide/quick-start' },
            { text: '像用 VS Code 一样搭积木', link: '/guide/vscode-workspace' },
            { text: 'AI 助手怎么用（幽灵补全与对话）', link: '/guide/ai-assistant' },
            { text: 'AI 帮画角色和做动画', link: '/guide/ai-drawing' },
            { text: '文件夹保存与云端协作', link: '/guide/git-and-cloud' },
            { text: '换 AI 大脑与装插件', link: '/guide/models-and-plugins' },
            { text: '常见问题与大白话词典', link: '/guide/faq' }
          ]
        }
      ],
      '/dev/': [
        {
          text: '团队开发指南',
          items: [
            { text: '从零重做的极速路线图', link: '/dev/roadmap' },
            { text: '整体架构大白话图解', link: '/dev/architecture' },
            { text: '100% 还原 VS Code 外观', link: '/dev/ui-replication' },
            { text: '积木翻译官：Scratch-IR 规范', link: '/dev/scratch-ir-dsl' },
            { text: '文件夹拆解与红绿黄对比', link: '/dev/git-deconstruction' },
            { text: '轻量 AI 核心与幽灵补全', link: '/dev/agent-core' },
            { text: '插件安全边界与编译规划', link: '/dev/plugin-and-compiler' },
            { text: '团队协作规矩与测试流程', link: '/dev/contributing' }
          ]
        }
      ],
      '/oneblock/': [
        {
          text: '开放协议',
          items: [
            { text: 'OneBlock 开放协议简介', link: '/oneblock/overview' }
          ]
        }
      ]
    },

    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    lastUpdated: {
      text: '最后更新于'
    },

    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '目录菜单',
    returnToTopLabel: '回到顶部',

    footer: {
      message: '用大白话讲清楚每一个细节 · AgentWarp 开源文档站',
      copyright: 'Copyright © 2026 AgentWarp Contributors'
    }
  }
})
