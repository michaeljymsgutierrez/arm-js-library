import { readdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { SITE_URL } from '@/lib/site-url'

const CONTENT_DIR = path.join(process.cwd(), 'content')
const DEMO_DIR = path.join(process.cwd(), 'app', 'demo')

// Falls back to one build-time date, shared across every file, only if git
// history for that file can't be read (e.g. no .git in the build sandbox) -
// otherwise every URL gets the date it actually last changed, from content.
const buildTimeFallback = new Date()
const lastModifiedOf = (filePath) => {
  try {
    const isoDate = execFileSync('git', ['log', '-1', '--format=%aI', '--', filePath], {
      encoding: 'utf8',
    }).trim()
    return isoDate ? new Date(isoDate) : buildTimeFallback
  } catch {
    return buildTimeFallback
  }
}

// Mirrors the routes under app/demo/** (see scripts/generate-api-reference.mjs
// for the API reference pages, which are walked from content/ directly below).
const DEMO_ROUTES = [
  '/collection-records/getter-setter-functions',
  '/collection-records/request-retrieve-functions/destroy-record',
  '/collection-records/request-retrieve-functions/get-collection',
  '/collection-records/request-retrieve-functions/reload',
  '/collection-records/request-retrieve-functions/rollback-attributes',
  '/collection-records/request-retrieve-functions/save',
  '/collection-records/state-properties',
  '/create-collection-record-function/create-record',
  '/push-collection-record-function/push-payload',
  '/remove-collection-records-functions/clear-collection',
  '/remove-collection-records-functions/unload-record',
  '/request-functions-from-server/find-all',
  '/request-functions-from-server/find-record',
  '/request-functions-from-server/passed-arguments',
  '/request-functions-from-server/query-record',
  '/request-functions-from-server/query',
  '/request-functions-from-server/returned-object',
  '/retrieve-functions-from-collections/get-alias',
  '/retrieve-functions-from-collections/get-request-alias',
  '/retrieve-functions-from-collections/get-collection',
  '/retrieve-functions-from-collections/peek-all',
  '/retrieve-functions-from-collections/peek-record',
]

/** Recursively collect every content/**\/*.mdx route + its source file, skipping _meta.js and dotfiles. */
const collectContentRoutes = async (dir, basePath = '') => {
  const entries = await readdir(dir, { withFileTypes: true })
  const routes = []

  for (const entry of entries) {
    if (entry.name.startsWith('_') || entry.name.startsWith('.')) continue

    const entryPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      routes.push(...(await collectContentRoutes(entryPath, `${basePath}/${entry.name}`)))
      continue
    }

    if (!entry.name.endsWith('.mdx')) continue

    const slug = entry.name === 'index.mdx' ? '' : `/${entry.name.replace(/\.mdx$/, '')}`
    routes.push({ route: `${basePath}${slug}` || '/', filePath: entryPath })
  }

  return routes
}

export default async function sitemap() {
  const contentRoutes = await collectContentRoutes(CONTENT_DIR)

  const docRoutes = contentRoutes.map(({ route, filePath }) => ({
    url: `${SITE_URL}${route}`,
    lastModified: lastModifiedOf(filePath),
  }))

  const demoRoutes = DEMO_ROUTES.map((route) => ({
    url: `${SITE_URL}/demo${route}`,
    lastModified: lastModifiedOf(path.join(DEMO_DIR, ...route.split('/'), 'page.jsx')),
  }))

  return [...docRoutes, ...demoRoutes]
}
