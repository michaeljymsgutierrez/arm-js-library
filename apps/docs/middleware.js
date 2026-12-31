import { NextResponse } from 'next/server'

// This site is fully statically prerendered, so a per-request nonce never
// reaches the already-built HTML - Next's App Router hydration/RSC bootstrap
// scripts and the next-themes no-flash script would render with no nonce at
// all and get blocked outright. 'unsafe-inline' is the pragmatic trade-off
// that keeps the site static rather than forcing it onto dynamic rendering.
// 'wasm-unsafe-eval' (narrower than 'unsafe-eval' - WASM compilation only, no
// JS eval) is required for Pagefind's search index, which runs as WebAssembly.
// github.com/img.shields.io are the homepage's CI/npm/license badge images.
const CONTENT_SECURITY_POLICY = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https://github.com https://img.shields.io;
  font-src 'self' data:;
  connect-src 'self';
  frame-ancestors 'none';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  upgrade-insecure-requests;
`
  .replace(/\s{2,}/g, ' ')
  .trim()

export function middleware() {
  const response = NextResponse.next()

  response.headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY)
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  return response
}

export const config = {
  // Every response gets the headers, error pages and API routes included -
  // only the already-hashed, already-immutable static chunks are skipped.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png).*)'],
}
