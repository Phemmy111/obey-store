import { auth, currentUser } from '@clerk/nextjs/server'
import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { query } from '@/lib/db'
import { getStoreDisplayHost, getStoreUrl, ROOT_DOMAIN } from '@/lib/store-url'
import { enterStoreAdminAction, toggleStoreActiveAction } from './actions'

export const dynamic = 'force-dynamic'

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

  const headerStore = await headers()
  const activeHost =
    headerStore.get('x-forwarded-host') ||
    headerStore.get('host') ||
    ROOT_DOMAIN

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="font-bold text-base sm:text-lg tracking-tight whitespace-nowrap">
              Obey <span className="text-[#C89B3C]">Store</span>
            </span>
            <span className="text-[10px] sm:text-xs uppercase tracking-widest bg-white/10 text-white/80 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded whitespace-nowrap">
              Control Room
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 text-xs shrink-0">
            <span className="text-white/60 hidden sm:inline">{email}</span>
            <Link href="/" className="text-white/80 hover:text-white whitespace-nowrap">
              ← Home
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Platform Overview</h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1">
            Monitor and manage all businesses running on Obey Store.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Total Stores', value: totalStores },
            { label: 'Active Stores', value: activeStores },
            { label: 'Total Products', value: totalProducts },
            { label: 'Total Orders', value: totalOrders },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-5"
            >
              <p className="text-[11px] sm:text-xs uppercase tracking-wider text-neutral-500">
                {stat.label}
              </p>
              <p className="text-2xl sm:text-3xl font-bold mt-1.5 sm:mt-2">{stat.value}</p>
            </div>
          ))}
        </div>

        {dbError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            Database error: {dbError}
          </div>
        )}

        {/* Stores List */}
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="font-semibold text-sm">Registered Stores</h2>
            <span className="text-xs text-neutral-500">{totalStores} total</span>
          </div>

          {stores.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-neutral-500">
              No stores registered yet.
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-neutral-100">
                {stores.map((store) => {
                  const storeUrl = getStoreUrl(store.slug, activeHost)
                  const storeDisplayHost = getStoreDisplayHost(store.slug, activeHost)
                  return (
                    <div key={store.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-neutral-900 truncate">
                            {store.name}
                          </div>
                          <a
                            href={storeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#9A7420] hover:underline break-all"
                          >
                            {storeDisplayHost} ↗
                          </a>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            store.is_active
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {store.is_active ? 'Active' : 'Suspended'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs bg-neutral-50 rounded-lg p-2.5">
                        <div>
                          <div className="text-neutral-400 uppercase text-[10px]">Template</div>
                          <div className="capitalize font-medium text-neutral-800 truncate">{store.template_id}</div>
                        </div>
                        <div>
                          <div className="text-neutral-400 uppercase text-[10px]">Products</div>
                          <div className="font-medium text-neutral-800">{store.product_count}</div>
                        </div>
                        <div>
                          <div className="text-neutral-400 uppercase text-[10px]">Orders</div>
                          <div className="font-medium text-neutral-800">{store.order_count}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-xs text-neutral-500 truncate">
                          {store.email || '—'}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <form action={enterStoreAdminAction}>
                            <input type="hidden" name="storeId" value={store.id} />
                            <button
                              type="submit"
                              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-black text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                            >
                              Manage
                            </button>
                          </form>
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
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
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
                    {stores.map((store) => {
                      const storeUrl = getStoreUrl(store.slug, activeHost)
                      const storeDisplayHost = getStoreDisplayHost(store.slug, activeHost)
                      return (
                        <tr key={store.id} className="hover:bg-neutral-50">
                          <td className="px-6 py-4">
                            <div className="font-medium text-neutral-900">
                              {store.name}
                            </div>
                            <a
                              href={storeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[#9A7420] hover:underline"
                            >
                              {storeDisplayHost} ↗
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
                            <div className="inline-flex items-center gap-2">
                              <form action={enterStoreAdminAction}>
                                <input type="hidden" name="storeId" value={store.id} />
                                <button
                                  type="submit"
                                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-black text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                                >
                                  Manage
                                </button>
                              </form>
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
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
