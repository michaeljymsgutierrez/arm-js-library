import { collectContentPages } from '@/lib/content-pages'
import { SITE_URL } from '@/lib/site-url'

/** Per the llms.txt convention (llmstxt.org): H1 + summary, then grouped markdown links. */
export async function GET() {
  const pages = await collectContentPages()
  const bySection = {
    Documentation: pages.filter((page) => page.route.startsWith('/docs') || page.route === '/docs'),
    'API Reference': pages.filter((page) => page.route.startsWith('/docs/api-reference')),
    Home: pages.filter((page) => page.route === '/'),
  }
  // API Reference is a subset of Documentation above - split it into its own section.
  bySection.Documentation = bySection.Documentation.filter(
    (page) => !page.route.startsWith('/docs/api-reference'),
  )

  const lines = [
    '# ARM JS Library',
    '',
    '> A lightweight, MobX-powered API resource manager for JavaScript - reactive collections, request deduplication, and JSON:API-friendly data normalization.',
    '',
    `Install: \`npm install arm-js-library --save\`. Source: https://github.com/michaeljymsgutierrez/arm-js-library`,
    '',
  ]

  for (const [section, sectionPages] of Object.entries(bySection)) {
    if (sectionPages.length === 0) continue
    lines.push(`## ${section}`, '')
    for (const page of sectionPages) {
      const descriptionSuffix = page.description ? `: ${page.description}` : ''
      lines.push(`- [${page.title}](${SITE_URL}${page.route})${descriptionSuffix}`)
    }
    lines.push('')
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
