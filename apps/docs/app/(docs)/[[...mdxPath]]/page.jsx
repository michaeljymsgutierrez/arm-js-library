import { generateStaticParamsFor, importPage } from 'nextra/pages'
import { getArticleBody } from '@/lib/article-text'
import { SITE_URL } from '@/lib/site-url'
import { useMDXComponents as getMDXComponents } from '../../../mdx-components.js'

export const generateStaticParams = generateStaticParamsFor('mdxPath')

export async function generateMetadata(props) {
  const params = await props.params
  const { metadata } = await importPage(params.mdxPath)
  return metadata
}

const Wrapper = getMDXComponents().wrapper

const AUTHOR = { '@type': 'Person', name: 'Michael Jyms Gutierrez' }

// The homepage describes the project itself (WebSite + the library as
// SoftwareSourceCode); every other content page is an Article, with its real
// body text so crawlers that don't run JavaScript can quote it directly.
const buildJsonLd = (mdxPath, metadata) => {
  const isHomepage = mdxPath.length === 0

  if (isHomepage) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'ARM JS Library',
          url: SITE_URL,
          description: metadata.description,
        },
        {
          '@type': 'SoftwareSourceCode',
          name: 'arm-js-library',
          description: metadata.description,
          codeRepository: 'https://github.com/michaeljymsgutierrez/arm-js-library',
          programmingLanguage: 'JavaScript',
          author: AUTHOR,
        },
      ],
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: metadata.title,
    description: metadata.description,
    url: `${SITE_URL}/${mdxPath.join('/')}`,
    author: AUTHOR,
  }
}

export default async function Page(props) {
  const params = await props.params
  const mdxPath = params.mdxPath ?? []
  const result = await importPage(mdxPath)
  const { default: MDXContent, toc, metadata } = result
  const jsonLd = buildJsonLd(mdxPath, metadata)
  if (mdxPath.length > 0) {
    jsonLd.articleBody = await getArticleBody(mdxPath)
  }

  // A literal "</script>" anywhere in articleBody (plain prose or inline code
  // mentioning a script tag - fenced code blocks are already stripped) would
  // close this tag early and dump the rest of the page as raw HTML, since
  // dangerouslySetInnerHTML bypasses React's usual escaping entirely.
  const jsonLdHtml = JSON.stringify(jsonLd).replace(/</g, '\\u003c')

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml }} />
      <Wrapper toc={toc} metadata={metadata}>
        <MDXContent {...props} params={params} />
      </Wrapper>
    </>
  )
}
