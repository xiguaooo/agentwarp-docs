import { defineConfig } from 'vitepress'

const base = process.env.VITEPRESS_BASE || '/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: 'AgentWarp 文档',
  description: 'AgentWarp 使用手册、开发指南与架构说明',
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
      { text: '使用手册', link: '/guide/what-is-agentwarp', activeMatch: '/guide/' },
      { text: '开发指南', link: '/dev/roadmap', activeMatch: '/dev/' },
      { text: '开放协议', link: '/oneblock/overview', activeMatch: '/oneblock/' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '使用手册',
          items: [
            { text: '认识 AgentWarp', link: '/guide/what-is-agentwarp' },
            { text: '快速入门', link: '/guide/quick-start' },
            { text: '多面板工作区', link: '/guide/vscode-workspace' },
            { text: '智能补全与对话辅助', link: '/guide/ai-assistant' },
            { text: '角色造型与动画生成', link: '/guide/ai-drawing' },
            { text: '目录存储与云端协作', link: '/guide/git-and-cloud' },
            { text: '模型配置与扩展插件', link: '/guide/models-and-plugins' },
            { text: '常见问题与术语表', link: '/guide/faq' }
          ]
        }
      ],
      '/dev/': [
        {
          text: '开发指南',
          items: [
            { text: '开发路线图', link: '/dev/roadmap' },
            { text: '整体架构说明', link: '/dev/architecture' },
            { text: '工作区界面实现规范', link: '/dev/ui-replication' },
            { text: 'Scratch-IR 中间表示规范', link: '/dev/scratch-ir-dsl' },
            { text: '工程解构与差异对比', link: '/dev/git-deconstruction' },
            { text: '智能核心与补全机制', link: '/dev/agent-core' },
            { text: '插件沙箱与编译规划', link: '/dev/plugin-and-compiler' },
            { text: '协作规范与测试流程', link: '/dev/contributing' }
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
