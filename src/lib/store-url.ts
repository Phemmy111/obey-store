export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.site')
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '')

export function isPathBasedDomain(domain: string = ROOT_DOMAIN): boolean {
  const host = domain.split(':')[0].toLowerCase()
  return host.endsWith('.vercel.app') || host === 'localhost' || host === '127.0.0.1'
}

export function getStoreDisplayHost(slug: string, domain: string = ROOT_DOMAIN): string {
  const cleanSlug = slug || 'your-store'
  if (isPathBasedDomain(domain)) {
    return `${domain}/store/${cleanSlug}`
  }
  return `${cleanSlug}.${domain}`
}

export function getStoreUrl(slug: string, domain: string = ROOT_DOMAIN): string {
  const host = domain.split(':')[0].toLowerCase()
  const protocol = host === 'localhost' || host === '127.0.0.1' ? 'http' : 'https'
  return `${protocol}://${getStoreDisplayHost(slug, domain)}`
}
