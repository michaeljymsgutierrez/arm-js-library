export default function manifest() {
  return {
    name: 'ARM JS Library',
    short_name: 'ARM JS',
    description:
      'A lightweight, MobX-powered API resource manager for JavaScript - reactive collections, request deduplication, and JSON:API-friendly data normalization.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#074b7a',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
