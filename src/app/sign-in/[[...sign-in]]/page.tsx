import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="font-display text-3xl font-bold text-black">
            Obey <span className="text-[#C89B3C]">Store</span>
          </span>
          <p className="mt-2 text-[var(--color-muted)] text-sm">
            Sign in to manage your store
          </p>
        </div>
        <SignIn
          routing="path"
          path="/sign-in"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/admin"
        />
      </div>
    </div>
  )
}
