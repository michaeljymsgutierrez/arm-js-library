import { collectContentPages } from '@/lib/content-pages'
import { SITE_URL } from '@/lib/site-url'

/**
 * Per the llms-full.txt convention: the full markdown text of every page in
 * one fetch, not just the title/description summary llms.txt gives. A short
 * table of contents up front, then each page's full (frontmatter-stripped)
 * markdown body, separated by a rule so a reader/crawler can tell pages apart.
 */
export async function GET() {
  const pages = await collectContentPages()

  const lines = [
    '# ARM JS Library',
    '',
    '> A lightweight, MobX-powered API resource manager for JavaScript - reactive collections, request deduplication, and JSON:API-friendly data normalization.',
    '',
    `Install: \`npm install arm-js-library --save\`. Source: https://github.com/michaeljymsgutierrez/arm-js-library`,
    '',
    '## Contents',
    '',
  ]

  for (const page of pages) {
    lines.push(`- [${page.title}](${SITE_URL}${page.route})`)
  }
  lines.push('')

  for (const page of pages) {
    lines.push('---', '', `# ${page.title}`, '', `Source: ${SITE_URL}${page.route}`, '', page.body, '')
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
