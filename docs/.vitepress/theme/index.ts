import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import PlainCard from './components/PlainCard.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('PlainCard', PlainCard)
  }
} satisfies Theme
