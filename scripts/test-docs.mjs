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
  // guide (8)
  'guide/what-is-agentwarp.md',
  'guide/quick-start.md',
  'guide/vscode-workspace.md',
  'guide/ai-assistant.md',
  'guide/ai-drawing.md',
  'guide/git-and-cloud.md',
  'guide/models-and-plugins.md',
  'guide/faq.md',
  // dev (8)
  'dev/roadmap.md',
  'dev/architecture.md',
  'dev/ui-replication.md',
  'dev/scratch-ir-dsl.md',
  'dev/git-deconstruction.md',
  'dev/agent-core.md',
  'dev/plugin-and-compiler.md',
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
    if (!/layout:\s*home/.test(content) || !/hero:/.test(content)) {
      errors.push('首页 docs/index.md 缺少 home 布局或 hero 配置')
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
  'guide/what-is-agentwarp.html',
  'guide/quick-start.html',
  'dev/roadmap.html',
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
