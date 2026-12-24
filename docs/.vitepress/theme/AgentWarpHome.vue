<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'

const link = (path: string) => withBase(path)

const titleChars = [...'AgentWarp']

const root = ref<HTMLElement | null>(null)
const glow = ref<HTMLElement | null>(null)
const badge = ref<HTMLElement | null>(null)

const tracks = [
  {
    code: 'UI / THEME',
    stage: 'STAGE 0 — 1',
    title: '原生 VS Code 骨架与 Token 皮肤',
    desc: '在 TurboWarp 源码基础上重构 8 区域多面板工作台与一键专注模式，通过语义化 CSS Token 自由切换 Dark Modern、Light Modern 与经典配色。',
    href: '/guide/workspace-and-themes',
    color: 'brand'
  },
  {
    code: 'AI / AGENT',
    stage: 'LIUNIUM v0.1',
    title: 'Ghost Blocks、分屏 DSL 与智能体编程',
    desc: '独立低延迟补全通道配合 Block-LSP 符号感知与无头 VM 试运行，支持 Tab 采纳、积木与 code.scratchdsl 实时联动，以及 AI 自写拓展与 Stage Use 视觉验证。',
    href: '/guide/ai-coding',
    color: 'cyan'
  },
  {
    code: 'STUDIO / GIT',
    stage: 'WORKFLOW',
    title: 'Paper.js 矢量工坊与解构式 Git 协作',
    desc: '文生 SVG、框选局部语义重绘、Potrace 位图转矢量与 4–8 帧连续动作入库；以确定性目录与 MD5 去重素材取代黑盒 .sb3，提供可视化 Block Diff 与合并。',
    href: '/guide/ai-vector-studio',
    color: 'emerald'
  },
  {
    code: 'RUST / IR',
    stage: 'STAGE 0 — 5',
    title: '逐步 Rust 替换路线与 OneBlock 编译链',
    desc: '按六阶段门禁渐进式以 Rust 升级工程内核、双轨运行时与渲染画布，并通过 /oneblock/v1 开放协议与 oneblock-cc 编译器向桌面与多端延伸。',
    href: '/dev/roadmap',
    color: 'amber'
  }
]

const timelineSteps = [
  { no: '01', tag: '入门', title: '认识与安装启动', desc: '架构定位、安装方式与首次打开', href: '/guide/getting-started' },
  { no: '02', tag: '工作台', title: '布局、皮肤与专注模式', desc: '8 区域骨架、Token 预设与禅模式', href: '/guide/workspace-and-themes' },
  { no: '03', tag: '创作', title: '积木、造型与调试', desc: '日常创作流程与实时变量观察', href: '/guide/daily-creation' },
  { no: '04', tag: '模型', title: '配置 AI 模型', desc: '云端 API、本地模型与多角色路由', href: '/guide/model-setup' },
  { no: '05', tag: '编程', title: 'Ghost Blocks 与 DSL', desc: '灰色幽灵积木、Tab 补全与左右分屏', href: '/guide/ai-coding' },
  { no: '06', tag: '美术', title: 'AI 矢量工坊', desc: 'Paper.js 绘图、框选重绘与逐帧动画', href: '/guide/ai-vector-studio' },
  { no: '07', tag: '进阶', title: '自写拓展与 Stage Use', desc: 'TS 拓展热重载自愈与舞台视觉测试', href: '/guide/ai-extensions-and-stage-use' },
  { no: '08', tag: '协作', title: '目录工程与 Git', desc: '解构目录、提交图谱与积木级 Diff', href: '/guide/git-and-collaboration' },
  { no: '09', tag: '生态', title: '插件、Skills 与打包', desc: '能力扩展、工作流技能与多端导出', href: '/guide/plugins-skills-and-export' },
  { no: '10', tag: '参考', title: '排障手册与词典', desc: '常见问题定位与核心术语速查', href: '/guide/troubleshooting-and-glossary' }
]

const specDoors = [
  { no: 'D1', title: '路线图与 Rust 替换', desc: 'Stage 0 至 Stage 5 渐进演进与验收门禁。', href: '/dev/roadmap' },
  { no: 'D2', title: '系统架构与 IPC 契约', desc: '桌面外壳、双轨运行边界与前后端通信协议。', href: '/dev/architecture' },
  { no: 'D4', title: 'Scratch-IR 与 DSL', desc: '确定性中间表示、EBNF 文法与双向映射。', href: '/dev/scratch-ir-dsl' },
  { no: 'D6', title: 'Liunium 与防幻觉', desc: '工具调用内核、无头 VM 验证与 Ghost Blocks。', href: '/dev/agent-and-ghost-blocks' }
]

const moreSpecs = [
  { code: 'D3', title: 'UI 骨架与源码改造点', href: '/dev/ui-and-theming' },
  { code: 'D5', title: '解构目录与 Git 引擎', href: '/dev/git-deconstruction' },
  { code: 'D7', title: '插件沙箱与 oneblock-cc', href: '/dev/plugins-edge-and-compiler' },
  { code: 'D8', title: '仓库规范与本地构建', href: '/dev/contributing' },
  { code: 'OB', title: 'OneBlock 开放协议概览', href: '/oneblock/overview' }
]

let raf = 0
let rectRaf = 0
let io: IntersectionObserver | null = null
let rect: DOMRect | null = null
let pointer: { x: number; y: number } | null = null
let allowTilt = true

function refreshRect() {
  rect = root.value?.getBoundingClientRect() ?? null
}

function scheduleRefresh() {
  if (rectRaf) return
  rectRaf = requestAnimationFrame(() => {
    rectRaf = 0
    refreshRect()
  })
}

function onPointerEnter(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  refreshRect()
  glow.value?.classList.add('is-on')
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  pointer = { x: event.clientX, y: event.clientY }
  if (raf) return
  raf = requestAnimationFrame(() => {
    raf = 0
    const p = pointer
    if (!p) return
    if (!rect) refreshRect()
    const box = rect

    if (glow.value) {
      glow.value.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`
    }

    if (allowTilt && box && badge.value) {
      const nx = (p.x - box.left) / Math.max(1, box.width) - 0.5
      const ny = (p.y - box.top) / Math.max(1, box.height) - 0.5
      badge.value.style.transition = 'none'
      badge.value.style.transform =
        `rotate(-3deg) rotateY(${nx * 16}deg) rotateX(${-ny * 16}deg) translateZ(0)`
    }
  })
}

function onPointerLeave() {
  glow.value?.classList.remove('is-on')
  pointer = null
  if (badge.value) {
    badge.value.style.transition = ''
    badge.value.style.transform = ''
  }
}

onMounted(() => {
  allowTilt = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  refreshRect()

  io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed')
        io?.unobserve(entry.target)
      }
    }
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' })
  document.querySelectorAll('.aw-home [data-reveal]').forEach((el) => io?.observe(el))

  window.addEventListener('scroll', scheduleRefresh, { passive: true })
  window.addEventListener('resize', scheduleRefresh, { passive: true })
})

onBeforeUnmount(() => {
  io?.disconnect()
  window.removeEventListener('scroll', scheduleRefresh)
  window.removeEventListener('resize', scheduleRefresh)
  if (raf) cancelAnimationFrame(raf)
  if (rectRaf) cancelAnimationFrame(rectRaf)
})
</script>

<template>
  <main
    ref="root"
    class="aw-home"
    @pointerenter="onPointerEnter"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <Teleport to="body">
      <i ref="glow" class="aw-glow" aria-hidden="true"></i>
    </Teleport>
    <div class="aw-grid" aria-hidden="true"></div>
    <div class="aw-watermark" aria-hidden="true">AW</div>
    <p class="aw-spine" aria-hidden="true">AGENTWARP · DOCS SPEC · 2026</p>

    <header class="aw-hero">
      <p class="aw-eyebrow rise">
        <i class="aw-eyebrow-mark" aria-hidden="true"></i>
        TURBOWARP SOURCE · RUST KERNEL · LIUNIUM AGENT
      </p>

      <div class="aw-hero-grid">
        <div class="aw-hero-title rise d1">
          <div class="aw-title-stack">
            <h1>
              <span v-for="(c, i) in titleChars" :key="i" :style="{ '--i': i }">{{ c }}</span>
            </h1>
            <p class="aw-hero-sub">为图形化创作打造的专业工作台</p>
          </div>
          <span class="aw-badge-wrap" aria-hidden="true">
            <span ref="badge" class="aw-badge3d">
              <img :src="link('/logo.png')" alt="" width="44" height="44" />
            </span>
          </span>
        </div>

        <div class="aw-hero-side rise d2">
          <p class="aw-hero-desc">
            基于 TurboWarp 源码与原生 VS Code 布局骨架，结合逐步 Rust 替换内核、Ghost Blocks 实时补全、Paper.js 矢量工坊与可控的目录化 Git 工程流。
          </p>
          <div class="aw-hero-actions">
            <a class="aw-btn aw-btn-primary" :href="link('/guide/getting-started')">
              按时间线阅读手册<span class="arr" aria-hidden="true">→</span>
            </a>
            <a class="aw-btn aw-btn-ghost" :href="link('/dev/roadmap')">
              工程开发指南
            </a>
            <a class="aw-btn aw-btn-text" :href="link('/oneblock/overview')">
              OneBlock 协议<span class="arr" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>

      <dl class="aw-facts rise d3">
        <div>
          <dt>文档体系</dt>
          <dd>20 篇</dd>
        </div>
        <div>
          <dt>演进路线</dt>
          <dd>Stage 0 — 5</dd>
        </div>
        <div>
          <dt>界面骨架</dt>
          <dd>8 区域工作台</dd>
        </div>
        <div>
          <dt>解耦协议</dt>
          <dd>/oneblock/v1</dd>
        </div>
      </dl>
    </header>

    <section class="aw-section aw-tracks" aria-labelledby="tracks-title">
      <div class="aw-section-head" data-reveal>
        <div>
          <p class="aw-kicker"><i class="aw-sec-no" aria-hidden="true">01</i>CORE ARCHITECTURE</p>
          <h2 id="tracks-title">四大核心维度</h2>
        </div>
        <p class="aw-head-note">从交互体验、AI 编排到底层内核</p>
      </div>

      <ol class="aw-track-list">
        <li v-for="(t, i) in tracks" :key="t.href">
          <a
            class="aw-track-row"
            :class="`tr-${t.color}`"
            :href="link(t.href)"
            data-reveal
            :style="{ '--d': `${i * 70}ms` }"
          >
            <span class="tr-meta">
              <i class="tr-code">{{ t.code }}</i>
              <span class="tr-stage">{{ t.stage }}</span>
            </span>
            <span class="tr-body">
              <strong>{{ t.title }}</strong>
              <em>{{ t.desc }}</em>
            </span>
            <span class="tr-arr" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2.5 8h11M9.5 4l4 4-4 4" />
              </svg>
            </span>
          </a>
        </li>
      </ol>
    </section>

    <section class="aw-section aw-timeline" aria-labelledby="timeline-title">
      <div class="aw-section-head" data-reveal>
        <div>
          <p class="aw-kicker"><i class="aw-sec-no" aria-hidden="true">02</i>USER GUIDE TIMELINE</p>
          <h2 id="timeline-title">十步使用时间线</h2>
        </div>
        <a class="aw-head-note aw-head-link" :href="link('/guide/getting-started')">
          从第 01 篇开始<span aria-hidden="true">→</span>
        </a>
      </div>

      <div class="aw-step-strip" data-reveal>
        <a
          v-for="(s, i) in timelineSteps"
          :key="s.href"
          class="aw-step-card"
          :href="link(s.href)"
          :style="{ '--d': `${i * 35}ms` }"
        >
          <div class="aw-step-top">
            <span class="aw-step-no">{{ s.no }}</span>
            <span class="aw-step-tag">{{ s.tag }}</span>
          </div>
          <strong>{{ s.title }}</strong>
          <p>{{ s.desc }}</p>
          <span class="aw-step-go" aria-hidden="true">阅读 →</span>
        </a>

        <a class="aw-step-more" :href="link('/guide/troubleshooting-and-glossary')">
          <b>词典与排障</b>
          <span>10 篇完整手册 · 随时查阅 →</span>
        </a>
      </div>
    </section>

    <section class="aw-section aw-doors" aria-labelledby="doors-title">
      <div class="aw-section-head" data-reveal>
        <div>
          <p class="aw-kicker"><i class="aw-sec-no" aria-hidden="true">03</i>ENGINEERING SPECS</p>
          <h2 id="doors-title">工程规范与协议入口</h2>
        </div>
        <a class="aw-head-note aw-head-link" :href="link('/dev/roadmap')">
          全部 8 篇开发规范<span aria-hidden="true">→</span>
        </a>
      </div>

      <div class="aw-doors-grid">
        <a
          v-for="(d, i) in specDoors"
          :key="d.href"
          class="aw-door"
          :href="link(d.href)"
          data-reveal
          :style="{ '--d': `${i * 70}ms` }"
        >
          <span class="no" aria-hidden="true">{{ d.no }}</span>
          <strong>{{ d.title }}</strong>
          <small>{{ d.desc }}</small>
        </a>
      </div>

      <nav class="aw-spec-bar" aria-label="其他工程规范" data-reveal>
        <a v-for="item in moreSpecs" :key="item.href" class="aw-spec-chip" :href="link(item.href)">
          <i>{{ item.code }}</i>
          <span>{{ item.title }}</span>
        </a>
      </nav>
    </section>

    <p class="aw-colophon" data-reveal>
      AgentWarp 官方文档站作为项目单一事实来源持续同步；Stage 3 及之后能力按路线图门禁分阶段交付。
    </p>
  </main>
</template>
