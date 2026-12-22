import type { Client } from '~/core/types/client'
import type { Subnet } from '~/core/types/subnet'
import type { User } from '~/core/types/user'
import { Role } from '~/core/enums/Role'

let counter = 0
export const newId = () =>
  `demo-${String(++counter).padStart(4, '0')}-${Math.random().toString(16).slice(2, 6)}`

export const ADMIN_ID = 'demo-admin'
export const EMPLOYEE_ID = 'demo-employee'

const user = (id: string, login: string, role: Role): User => ({
  id,
  login,
  role,
  email: `${login}@example.com`,
})

const users: User[] = [
  user(ADMIN_ID, 'admin', Role.Admin),
  user(EMPLOYEE_ID, 'aigerim', Role.Employee),
  user('demo-daniyar', 'daniyar', Role.Employee),
  user('demo-olga', 'olga', Role.Employee),
  user('demo-ruslan', 'ruslan', Role.Employee),
]

const subnet = (
  id: string,
  name: string,
  subnetIp: string,
  subnetMask: number
): Subnet => ({ id, name, subnetIp, subnetMask, userId: ADMIN_ID })

const subnets: Subnet[] = [
  subnet('demo-office', 'Office', '10.8.0.0', 24),
  subnet('demo-remote', 'Remote staff', '10.8.1.0', 24),
  subnet('demo-warehouse', 'Warehouse', '10.8.2.0', 26),
  subnet('demo-cameras', 'Cameras', '10.8.3.0', 28),
]

// Never looks like a real WireGuard key
export const fakeKey = (name: string) =>
  `DEMO-NOT-A-KEY-${name.toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`

const client = (
  name: string,
  clientIp: string,
  subnetId: string,
  userId: string,
  isEnabled = true
): Client => ({
  id: newId(),
  name,
  clientIp,
  publicKey: fakeKey(name),
  privateKeyRef: '',
  isEnabled,
  subnetId,
  userId,
})

const clients: Client[] = [
  client('aigerim-laptop', '10.8.1.10', 'demo-remote', EMPLOYEE_ID),
  client('aigerim-phone', '10.8.1.11', 'demo-remote', EMPLOYEE_ID),
  client('daniyar-laptop', '10.8.1.12', 'demo-remote', 'demo-daniyar'),
  client('olga-desktop', '10.8.0.14', 'demo-office', 'demo-olga'),
  client('meeting-room', '10.8.0.20', 'demo-office', 'demo-olga'),
  client('scanner-gate-1', '10.8.2.5', 'demo-warehouse', 'demo-ruslan'),
  client('scanner-gate-2', '10.8.2.6', 'demo-warehouse', 'demo-ruslan', false),
  client('camera-hub', '10.8.3.2', 'demo-cameras', 'demo-ruslan'),
]

export const db = { users, subnets, clients }
