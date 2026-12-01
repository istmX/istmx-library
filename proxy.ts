import { NextResponse, type NextRequest } from 'next/server'

/**
 * Edge redirects for crawlers and old deep links.
 * `/library` and `/blocks` index routes are left alone so humans still see
 * the "we moved" page; every deeper path 308s to the same path on ui.istmx.xyz.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/library' || pathname === '/blocks') {
    return NextResponse.next()
  }

  // Deep links map onto the new site's real routes:
  // /library/:slug -> /components?item=:slug
  // /blocks/:slug  -> /component?item=:slug-block (e.g. ai-chat -> ai-chat-block)
  const libraryMatch = pathname.match(/^\/library\/([^/]+)$/)
  const blocksMatch = pathname.match(/^\/blocks\/([^/]+)$/)
  const mapped = libraryMatch
    ? `/components?item=${libraryMatch[1]}`
    : blocksMatch
      ? `/component?item=${blocksMatch[1]}-block`
      : pathname

  const target = new URL(
    pathname.startsWith('/library') || pathname.startsWith('/blocks')
      ? `https://ui.istmx.xyz${mapped}${request.nextUrl.search}`
      : 'https://ui.istmx.xyz',
    request.url,
  )
  return NextResponse.redirect(target, 308)
}

export const config = {
  matcher: ['/library/:path*', '/blocks/:path*'],
}
