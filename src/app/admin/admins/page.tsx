import { getAdmins } from './actions'
import { AdminsManagerClient } from './AdminsManagerClient'
import { getCurrentAdminStore } from '@/lib/current-store'
import { currentUser } from '@clerk/nextjs/server'

export const metadata = { title: 'Manage Admins' }

export default async function AdminsPage() {
  const [admins, store, user] = await Promise.all([
    getAdmins(),
    getCurrentAdminStore(),
    currentUser(),
  ])
  const ownerEmail =
    user?.emailAddresses?.[0]?.emailAddress?.toLowerCase() ||
    store?.email?.toLowerCase() ||
    ''
  return <AdminsManagerClient ownerEmail={ownerEmail} initialAdmins={admins} />
}
