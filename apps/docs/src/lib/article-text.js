import { readFile } from 'node:fs/promises'
import path from 'node:path'

const CONTENT_DIR = path.join(process.cwd(), 'content')

// Good enough for a JSON-LD articleBody (crawlers quote this, not the
// rendered DOM) - not a full markdown AST render, just strips the syntax
// noise down to the words a reader would actually see.
const toPlainText = (source) =>
  source
    .replace(/^---\n[\s\S]*?\n---\n?/, '') // frontmatter
    .replace(/```[\s\S]*?```/g, ' ') // fenced code blocks
    .replace(/`([^`]*)`/g, '$1') // inline code
    .replace(/<[^>]+>/g, ' ') // JSX/HTML tags
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links -> link text
    .replace(/[#>*_~]/g, ' ') // markdown punctuation
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Reads a content page's raw .mdx source and returns its plain-text body, for
 * a JSON-LD articleBody. Section index pages live at `<path>/index.mdx`
 * rather than `<path>.mdx`, so that's tried as a fallback.
 */
export const getArticleBody = async (mdxPath = []) => {
  const candidates =
    mdxPath.length === 0
      ? [path.join(CONTENT_DIR, 'index.mdx')]
      : [
          `${path.join(CONTENT_DIR, ...mdxPath)}.mdx`,
          path.join(CONTENT_DIR, ...mdxPath, 'index.mdx'),
        ]

  for (const filePath of candidates) {
    try {
      return toPlainText(await readFile(filePath, 'utf8'))
    } catch {
      continue
    }
  }

  return ''
}
