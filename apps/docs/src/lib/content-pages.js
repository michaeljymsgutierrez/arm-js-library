import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const CONTENT_DIR = path.join(process.cwd(), 'content')

/**
 * Every page's frontmatter here is a flat `key: value` block (see
 * scripts/generate-api-reference.mjs and content/**\/*.mdx) - a tiny line
 * parser avoids pulling in a full YAML engine just for `title`/`description`.
 */
const parseFrontmatter = (source) => {
  const match = source.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}

  const data = {}
  for (const line of match[1].split('\n')) {
    const lineMatch = line.match(/^(\w+):\s*"?(.*?)"?$/)
    if (lineMatch) data[lineMatch[1]] = lineMatch[2]
  }
  return data
}

const stripFrontmatter = (source) => source.replace(/^---\n[\s\S]*?\n---\n?/, '').trim()

/**
 * Recursively collect every content/**\/*.mdx page's route, frontmatter
 * title/description, and raw markdown body (frontmatter stripped, markdown
 * syntax left intact) - shared by the llms.txt (summary) and llms-full.txt
 * (full dump) routes so the directory walk and frontmatter parsing exist in
 * exactly one place.
 */
export const collectContentPages = async (dir = CONTENT_DIR, basePath = '') => {
  const entries = await readdir(dir, { withFileTypes: true })
  const pages = []

  for (const entry of entries) {
    if (entry.name.startsWith('_') || entry.name.startsWith('.')) continue

    const entryPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      pages.push(...(await collectContentPages(entryPath, `${basePath}/${entry.name}`)))
      continue
    }

    if (!entry.name.endsWith('.mdx')) continue

    const slug = entry.name === 'index.mdx' ? '' : `/${entry.name.replace(/\.mdx$/, '')}`
    const route = `${basePath}${slug}` || '/'
    const source = await readFile(entryPath, 'utf8')
    const data = parseFrontmatter(source)

    pages.push({
      route,
      title: data.title || route,
      description: data.description || '',
      body: stripFrontmatter(source),
    })
  }

  return pages
}
