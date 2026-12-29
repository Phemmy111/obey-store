import { auth, currentUser } from '@clerk/nextjs/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { query } from '@/lib/db'
import { toggleStoreActiveAction } from './actions'

export const dynamic = 'force-dynamic'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.com'
const DEFAULT_SUPER_ADMINS = ['femiadeleke2020@gmail.com']

function getSuperAdminEmails(): string[] {
  const fromEnv = process.env.SUPER_ADMIN_EMAILS
  if (!fromEnv) return DEFAULT_SUPER_ADMINS
  return fromEnv
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

interface StoreRow {
  id: string
  name: string
  slug: string
  email: string | null
  owner_id: string
  template_id: string
  is_active: boolean
  created_at: string
  product_count: string
  order_count: string
}

export default async function SuperAdminPage() {
  const { userId } = await auth()
  if (!userId) {
    redirect('/sign-in?redirect_url=/super-admin')
  }

  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress?.toLowerCase() || ''

  if (!email || !getSuperAdminEmails().includes(email)) {
    redirect('/')
  }

  let stores: StoreRow[] = []
  let dbError: string | null = null

  try {
    stores = await query<StoreRow>(
      `SELECT
        s.id, s.name, s.slug, s.email, s.owner_id, s.template_id, s.is_active, s.created_at,
        (SELECT COUNT(*)::text FROM public.products p WHERE p.store_id = s.id) AS product_count,
        (SELECT COUNT(*)::text FROM public.orders o WHERE o.store_id = s.id) AS order_count
      FROM public.stores s
      ORDER BY s.created_at DESC`
    )
  } catch (err: any) {
    dbError = err?.message || 'Could not load stores from database.'
  }

  const totalStores = stores.length
  const activeStores = stores.filter((s) => s.is_active).length
  const totalProducts = stores.reduce((sum, s) => sum + Number(s.product_count || 0), 0)
  const totalOrders = stores.reduce((sum, s) => sum + Number(s.order_count || 0), 0)

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="bg-black text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg tracking-tight">
              Obey <span className="text-[#C89B3C]">Store</span>
            </span>
            <span className="text-xs uppercase tracking-widest bg-white/10 text-white/80 px-2.5 py-1 rounded">
              Control Room
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-white/60 hidden sm:inline">{email}</span>
            <Link href="/" className="text-white/80 hover:text-white">
              ← Home
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Platform Overview</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Monitor and manage all businesses running on Obey Store.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Stores', value: totalStores },
            { label: 'Active Stores', value: activeStores },
            { label: 'Total Products', value: totalProducts },
            { label: 'Total Orders', value: totalOrders },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-neutral-200 rounded-xl p-5"
            >
              <p className="text-xs uppercase tracking-wider text-neutral-500">
                {stat.label}
              </p>
              <p className="text-3xl font-bold mt-2">{stat.value}</p>
            </div>
          ))}
        </div>

        {dbError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            Database error: {dbError}
          </div>
        )}

        {/* Stores Table */}
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="font-semibold text-sm">Registered Stores</h2>
            <span className="text-xs text-neutral-500">{totalStores} total</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-3">Store</th>
                  <th className="px-6 py-3">Owner Email</th>
                  <th className="px-6 py-3">Template</th>
                  <th className="px-6 py-3">Products</th>
                  <th className="px-6 py-3">Orders</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {stores.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-neutral-500"
                    >
                      No stores registered yet.
                    </td>
                  </tr>
                ) : (
                  stores.map((store) => (
                    <tr key={store.id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-neutral-900">
                          {store.name}
                        </div>
                        <a
                          href={`https://${store.slug}.${ROOT_DOMAIN}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#9A7420] hover:underline"
                        >
                          {store.slug}.{ROOT_DOMAIN} ↗
                        </a>
                      </td>
                      <td className="px-6 py-4 text-neutral-600">
                        {store.email || '—'}
                      </td>
                      <td className="px-6 py-4 capitalize text-neutral-600">
                        {store.template_id}
                      </td>
                      <td className="px-6 py-4">{store.product_count}</td>
                      <td className="px-6 py-4">{store.order_count}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            store.is_active
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {store.is_active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <form action={toggleStoreActiveAction}>
                          <input type="hidden" name="storeId" value={store.id} />
                          <input
                            type="hidden"
                            name="nextActive"
                            value={String(!store.is_active)}
                          />
                          <button
                            type="submit"
                            className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                              store.is_active
                                ? 'border-red-200 text-red-700 hover:bg-red-50'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            {store.is_active ? 'Suspend' : 'Activate'}
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  )
}
