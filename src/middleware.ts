import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isProtectedRoute = createRouteMatcher(['/admin(.*)', '/onboarding(.*)', '/super-admin(.*)'])

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.site'

function extractSubdomain(host: string): string | null {
  const hostname = host.split(':')[0].toLowerCase()

  // Local development: e.g. bhetthy.localhost
  if (hostname.endsWith('.localhost')) {
    const sub = hostname.replace('.localhost', '')
    return sub && sub !== 'www' ? sub : null
  }

  // Production: e.g. bhetthy.obeystore.site
  const rootDomain = ROOT_DOMAIN.split(':')[0].toLowerCase()
  if (hostname.endsWith(`.${rootDomain}`)) {
    const sub = hostname.slice(0, -(rootDomain.length + 1))
    return sub && sub !== 'www' ? sub : null
  }

  return null
}

export default clerkMiddleware(async (auth, req) => {
  const host = req.headers.get('host') || ''
  const subdomain = extractSubdomain(host)
  const { pathname } = req.nextUrl

  // Storefront subdomain request (e.g. bhetthy.obeystore.site)
  if (subdomain && !pathname.startsWith('/api')) {
    const requestHeaders = new Headers(req.headers)
    requestHeaders.set('x-store-slug', subdomain)
    requestHeaders.set('x-store-base-path', '')
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  }

  // Path-based storefront request for Vercel domains (e.g. obey-store.vercel.app/store/bhetthy)
  const storePathMatch = pathname.match(/^\/store\/([a-z0-9-]+)(\/.*)?$/i)
  if (storePathMatch) {
    const [, slug, rest = ''] = storePathMatch
    const requestHeaders = new Headers(req.headers)
    requestHeaders.set('x-store-slug', slug.toLowerCase())
    requestHeaders.set('x-store-base-path', `/store/${slug.toLowerCase()}`)
    const rewriteUrl = req.nextUrl.clone()
    rewriteUrl.pathname = rest || '/'
    return NextResponse.rewrite(rewriteUrl, {
      request: {
        headers: requestHeaders,
      },
    })
  }

  // Platform root domain: protect owner dashboard and onboarding
  if (isProtectedRoute(req)) {
    const { userId } = await auth()
    if (!userId) {
      const signInUrl = new URL('/sign-in', req.url)
      signInUrl.searchParams.set('redirect_url', req.url)
      return NextResponse.redirect(signInUrl)
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
