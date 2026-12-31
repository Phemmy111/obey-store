import Link from 'next/link'
import { GoogleOneTap, SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#FAF8F5] py-12 px-4">
      <Link
        href="/"
        aria-label="Close sign up"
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

      <div className="w-full max-w-md flex flex-col items-center">
        <div className="text-center mb-6 sm:mb-8">
          <Link href="/" className="font-display text-3xl font-bold text-[#141414]">
            Obey <span className="text-[#B88A2E]">Store</span>
          </Link>
          <p className="mt-2 text-neutral-600 text-sm">
            Create your free account to launch your store
          </p>
        </div>
        <GoogleOneTap />
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/onboarding"
        />
      </div>
    </div>
  )
}
