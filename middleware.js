import { NextResponse } from 'next/server'

// Legacy links (/0/<encoded url>, /1/<encoded url>) must be decoded exactly
// once. Depending on where the app runs, Next.js hands pages their params
// already decoded (Vercel) or still encoded (next start), so pass the path as
// it arrived and let the page decode that. The query goes along: a link that
// arrived decoded has its own query there (see legacyTarget in utils/make-link.js).
export function middleware(request) {
    const { pathname, search } = new URL(request.url)
    const headers = new Headers(request.headers)
    headers.set('x-raw-path', pathname)
    headers.set('x-raw-search', search)
    return NextResponse.next({ request: { headers } })
}

export const config = {
    matcher: ['/0/:path*', '/1/:path*'],
}
