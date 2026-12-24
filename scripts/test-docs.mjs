import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const DOCS_DIR = path.join(ROOT_DIR, 'docs')
const DIST_DIR = path.join(DOCS_DIR, '.vitepress', 'dist')
const WORKFLOW_FILE = path.join(ROOT_DIR, '.github', 'workflows', 'deploy.yml')

const EXPECTED_DOCS = [
  'index.md',
  // guide (10)
  'guide/getting-started.md',
  'guide/workspace-and-themes.md',
  'guide/daily-creation.md',
  'guide/model-setup.md',
  'guide/ai-coding.md',
  'guide/ai-vector-studio.md',
  'guide/ai-extensions-and-stage-use.md',
  'guide/git-and-collaboration.md',
  'guide/plugins-skills-and-export.md',
  'guide/troubleshooting-and-glossary.md',
  // dev (8)
  'dev/roadmap.md',
  'dev/architecture.md',
  'dev/ui-and-theming.md',
  'dev/scratch-ir-dsl.md',
  'dev/git-deconstruction.md',
  'dev/agent-and-ghost-blocks.md',
  'dev/plugins-edge-and-compiler.md',
  'dev/contributing.md',
  // oneblock brief (1)
  'oneblock/overview.md'
]

const errors = []

console.log(`🔍 [1/4] 检查 ${EXPECTED_DOCS.length} 篇文档、品牌图标与 GitHub Pages 工作流是否齐全...`)
for (const relPath of EXPECTED_DOCS) {
  const fullPath = path.join(DOCS_DIR, relPath)
  if (!fs.existsSync(fullPath)) {
    errors.push(`缺少文档文件: docs/${relPath}`)
  }
}
for (const asset of ['public/logo.png', 'public/favicon.png']) {
  if (!fs.existsSync(path.join(DOCS_DIR, asset))) {
    errors.push(`缺少图标资源: docs/${asset}`)
  }
}
if (!fs.existsSync(WORKFLOW_FILE)) {
  errors.push('缺少 GitHub Pages 自动部署工作流: .github/workflows/deploy.yml')
}

console.log('📝 [2/4] 检查每篇文档内容、标题与内部链接...')
const validRoutes = new Set(
  EXPECTED_DOCS.map((relPath) => {
    if (relPath === 'index.md') return '/'
    return '/' + relPath.replace(/\.md$/, '')
  })
)

const internalLinkRegex = /\[[^\]]*\]\((\/(?:guide|dev|oneblock)\/[^)#?\s]+)(?:[#?][^)]*)?\)/g

for (const relPath of EXPECTED_DOCS) {
  const fullPath = path.join(DOCS_DIR, relPath)
  if (!fs.existsSync(fullPath)) continue

  const content = fs.readFileSync(fullPath, 'utf8')
  if (!content.trim()) {
    errors.push(`文档内容为空: docs/${relPath}`)
    continue
  }

  if (relPath === 'index.md') {
    const isCustomPage = /layout:\s*page/.test(content) && /<AgentWarpHome\s*\/>/.test(content)
    const isHomeHero = /layout:\s*home/.test(content) && /hero:/.test(content)
    if (!isCustomPage && !isHomeHero) {
      errors.push('首页 docs/index.md 缺少定制首页组件 (<AgentWarpHome />) 或 home 布局配置')
    }
  } else {
    const body = content.replace(/^---[\s\S]*?---\s*/, '')
    if (!/^#\s+.+/m.test(body)) {
      errors.push(`缺少一级标题 (# ): docs/${relPath}`)
    }
  }

  let match
  while ((match = internalLinkRegex.exec(content)) !== null) {
    const rawTarget = match[1].replace(/\.md$/, '').replace(/\/+$/, '')
    if (!validRoutes.has(rawTarget)) {
      errors.push(`存在无效内部链接 "${match[1]}" 于 docs/${relPath}`)
    }
  }
}

console.log('🏗️  [3/4] 运行 VitePress 构建 (npx vitepress build docs)...')
try {
  execSync('npx vitepress build docs', {
    cwd: ROOT_DIR,
    stdio: 'inherit'
  })
} catch (err) {
  errors.push(`VitePress 构建失败: ${err instanceof Error ? err.message : String(err)}`)
}

console.log('📦 [4/4] 校验构建产物 dist 目录...')
const expectedFiles = [
  'index.html',
  'logo.png',
  'favicon.png',
  'guide/getting-started.html',
  'guide/model-setup.html',
  'guide/ai-extensions-and-stage-use.html',
  'dev/roadmap.html',
  'dev/agent-and-ghost-blocks.html',
  'oneblock/overview.html'
]

for (const relFile of expectedFiles) {
  const fullDistPath = path.join(DIST_DIR, relFile)
  if (!fs.existsSync(fullDistPath)) {
    errors.push(`构建产物缺失: docs/.vitepress/dist/${relFile}`)
  }
}

if (errors.length > 0) {
  console.error('\n❌ 文档站测试未通过，发现以下问题:')
  for (const err of errors) {
    console.error(`  - ${err}`)
  }
  process.exit(1)
}

console.log(`\n✅ 全部检查通过！${EXPECTED_DOCS.length} 篇文档、品牌图标、链接与 GitHub Pages 工作流均已就绪。`)
process.exit(0)
