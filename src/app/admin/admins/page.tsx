import { getAdmins } from './actions'
import { AdminsManagerClient } from './AdminsManagerClient'

export const metadata = { title: 'Manage Admins - Bhetty Collection' }

export default async function AdminsPage() {
  const admins = await getAdmins()
  return <AdminsManagerClient initialAdmins={admins} />
}
