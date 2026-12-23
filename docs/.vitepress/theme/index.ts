import { defineComponent, h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
// 样式按区域拆分，import 顺序即层叠顺序，responsive.css 保持最后
import './base.css'
import './chrome.css'
import './doc.css'
import './home.css'
import './responsive.css'
import PlainCard from './components/PlainCard.vue'
import ReadingProgress from './ReadingProgress.vue'

const Layout = defineComponent({
  setup() {
    return () =>
      h(DefaultTheme.Layout, null, {
        'layout-top': () => h(ReadingProgress)
      })
  }
})

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('PlainCard', PlainCard)
  }
} satisfies Theme
