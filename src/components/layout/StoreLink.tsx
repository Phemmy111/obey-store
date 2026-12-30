'use client'

import Link, { type LinkProps } from 'next/link'
import { createContext, useContext, type ReactNode } from 'react'

const StoreBasePathContext = createContext<string>('')

export function StoreBasePathProvider({
  basePath,
  children,
}: {
  basePath: string
  children: ReactNode
}) {
  return (
    <StoreBasePathContext.Provider value={basePath}>
      {children}
    </StoreBasePathContext.Provider>
  )
}

export function useStoreBasePath(): string {
  return useContext(StoreBasePathContext)
}

export function prefixStoreHref(href: string, basePath: string): string {
  if (!basePath || !href.startsWith('/')) return href
  if (href === basePath || href.startsWith(`${basePath}/`)) return href
  if (href.startsWith('/admin') || href.startsWith('/sign-in') || href.startsWith('/sign-up') || href.startsWith('/api')) {
    return href
  }
  return href === '/' ? basePath : `${basePath}${href}`
}

type StoreLinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> &
  LinkProps & {
    href: string
  }

export function StoreLink({ href, ...props }: StoreLinkProps) {
  const basePath = useStoreBasePath()
  return <Link href={prefixStoreHref(href, basePath)} {...props} />
}
