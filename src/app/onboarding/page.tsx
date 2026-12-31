'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { SignOutButton, UserButton, useUser } from '@clerk/nextjs'
import { createStoreAction, type OnboardingState } from './actions'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.site'

const initialState: OnboardingState = {}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

export default function OnboardingPage() {
  const { user } = useUser()
  const currentEmail = user?.primaryEmailAddress?.emailAddress
  const [state, formAction, isPending] = useActionState(
    createStoreAction,
    initialState
  )
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)

  const handleNameChange = (value: string) => {
    setName(value)
    if (!slugTouched) {
      setSlug(toSlug(value))
    }
  }

  return (
    <main className="min-h-screen relative bg-[#FAF8F5] flex items-center justify-center px-4 py-12">
      <Link
        href="/"
        aria-label="Cancel and return home"
        className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900 hover:text-neutral-900 shadow-sm transition-colors"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </Link>

      <div className="w-full max-w-lg bg-white border border-neutral-200 rounded-2xl p-5 sm:p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <UserButton />
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                Signed in as
              </p>
              <p className="truncate text-xs font-medium text-neutral-900">
                {currentEmail || 'Current account'}
              </p>
            </div>
          </div>
          <SignOutButton redirectUrl="/sign-in">
            <button
              type="button"
              className="shrink-0 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-colors cursor-pointer"
            >
              Switch account
            </button>
          </SignOutButton>
        </div>

        <div className="mb-6 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8F6A1B]">
            Obey Store
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-neutral-900">
            Launch your business website
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Enter your business details below. No coding required — your storefront
            will be ready on your own subdomain.
          </p>
        </div>

        <form action={formAction} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-neutral-800 mb-1"
            >
              Business name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Bhetthy Collection"
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="slug"
              className="block text-sm font-medium text-neutral-800 mb-1"
            >
              Store subdomain
            </label>
            <div className="flex rounded-lg border border-neutral-300 overflow-hidden focus-within:border-neutral-900">
              <input
                id="slug"
                name="slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setSlug(toSlug(e.target.value))
                }}
                placeholder="bhetthy"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm focus:outline-none"
              />
              <span className="shrink-0 bg-neutral-100 border-l border-neutral-300 px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm text-neutral-600 flex items-center">
                .{ROOT_DOMAIN}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="tagline"
              className="block text-sm font-medium text-neutral-800 mb-1"
            >
              Short tagline <span className="text-neutral-400">(optional)</span>
            </label>
            <input
              id="tagline"
              name="tagline"
              type="text"
              placeholder="Quality fashion & accessories delivered fast"
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="whatsappNumber"
                className="block text-sm font-medium text-neutral-800 mb-1"
              >
                WhatsApp number
              </label>
              <input
                id="whatsappNumber"
                name="whatsappNumber"
                type="tel"
                placeholder="+234 801 234 5678"
                className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="primaryColor"
                className="block text-sm font-medium text-neutral-800 mb-1"
              >
                Brand color
              </label>
              <input
                id="primaryColor"
                name="primaryColor"
                type="color"
                defaultValue="#111827"
                className="w-full h-[42px] rounded-lg border border-neutral-300 px-1 py-1 cursor-pointer"
              />
            </div>
          </div>

          {state?.error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-neutral-900 text-white py-2.5 text-sm font-medium hover:bg-neutral-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isPending ? 'Creating your store...' : 'Create my Obey Store'}
          </button>
        </form>
      </div>
    </main>
  )
}
