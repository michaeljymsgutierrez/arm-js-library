// Falls back to the production domain, never the dev server port (3002), so a
// missing NEXT_PUBLIC_SITE_URL env var in any deployment never leaks an
// unreachable localhost URL into canonical/sitemap/robots/llms.txt output.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://arm-js-library-docs.vercel.app'
