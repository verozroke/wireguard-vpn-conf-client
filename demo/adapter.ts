import {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import type { Client } from '~/core/types/client'
import { Role } from '~/core/enums/Role'
import { ADMIN_ID, db, EMPLOYEE_ID, fakeKey, newId } from './data'
import { clientIpError, subnetError } from './ip'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Body = Record<string, any>
type Handler = (params: string[], body: Body, token: string) => unknown

const LATENCY = 200

class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

const find = <T extends { id: string }>(items: T[], id: string): T => {
  const item = items.find((i) => i.id === id)
  if (!item) throw new HttpError(404, 'Not found')
  return item
}

const check = (error: string | null) => {
  if (error) throw new HttpError(400, error)
}

const withRelations = (client: Client): Client => ({
  ...client,
  user: db.users.find((u) => u.id === client.userId),
  subnet: db.subnets.find((s) => s.id === client.subnetId),
})

const configuration = (client: Client) =>
  `# Demo file. Keys and server are not real, the tunnel will not start.
[Interface]
PrivateKey = DEMO-NOT-A-PRIVATE-KEY
Address = ${client.clientIp}/32
DNS = 192.0.2.53

[Peer]
PublicKey = DEMO-NOT-A-SERVER-KEY
Endpoint = vpn.demo.invalid:51820
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 20
`

const routes: [method: string, path: RegExp, handler: Handler][] = [
  // user
  [
    'post',
    /^\/user\/login$/,
    (_, { login }) => {
      const user = db.users.find((u) => u.login === login)
      if (!user) throw new HttpError(400, 'Invalid credentials')
      return { access_token: `demo:${user.id}`, token_type: 'bearer' }
    },
  ],
  [
    'get',
    /^\/user\/me$/,
    (_params, _body, token) => find(db.users, token.replace('demo:', '')),
  ],
  [
    'post',
    /^\/user\/send-email$/,
    () => ({ message: 'Demo: no email is sent, any six digits will work.' }),
  ],
  ['post', /^\/user\/verify-email$/, () => ({ message: 'Code accepted.' })],
  ['put', /^\/user\/change-password$/, () => ({ status: 'Password changed' })],
  ['get', /^\/user\/$/, () => db.users],
  [
    'get',
    /^\/user\/employees$/,
    () => db.users.filter((u) => u.role === Role.Employee),
  ],
  [
    'post',
    /^\/user\/register$/,
    (_, body) => {
      if (!body.login || !body.email)
        throw new HttpError(400, 'Login and email are required')
      if (db.users.some((u) => u.login === body.login))
        throw new HttpError(400, 'Login already taken')
      if ((body.password ?? '').length < 8)
        throw new HttpError(400, 'Password must be at least 8 characters long')
      const user = {
        id: newId(),
        login: body.login,
        email: body.email,
        role: body.is_admin ? Role.Admin : Role.Employee,
      }
      db.users.push(user)
      return user
    },
  ],
  [
    'put',
    /^\/user\/([^/]+)\/login$/,
    ([id], { login }) => {
      if (!login) throw new HttpError(400, 'Login is required')
      if (db.users.some((u) => u.login === login && u.id !== id))
        throw new HttpError(400, 'Login already taken')
      return Object.assign(find(db.users, id), { login })
    },
  ],
  [
    'delete',
    /^\/user\/([^/]+)$/,
    ([id]) => {
      if (id === ADMIN_ID || id === EMPLOYEE_ID)
        throw new HttpError(400, 'This account opens the demo, keep it')
      if (db.clients.some((c) => c.userId === id))
        throw new HttpError(
          500,
          'Error deleting user: Foreign key constraint failed on the field: `Client_userId_fkey (index)`'
        )
      db.users = db.users.filter((u) => u.id !== id)
      return { status: 'deleted' }
    },
  ],

  // subnet
  ['get', /^\/subnet\/$/, () => db.subnets],
  [
    'post',
    /^\/subnet\/$/,
    (_, body) => {
      const subnetMask = Number(body.subnetMask || NaN)
      if (!body.name) throw new HttpError(400, 'Name is required')
      check(subnetError(body.subnetIp, subnetMask))
      if (db.subnets.some((s) => s.subnetIp === body.subnetIp))
        throw new HttpError(400, 'Subnet already listed in configuration')
      const subnet = { ...body, id: newId(), subnetMask }
      db.subnets.push(subnet as (typeof db.subnets)[number])
      return subnet
    },
  ],
  [
    'put',
    /^\/subnet\/([^/]+)\/(name|subnet-ip|subnet-mask)$/,
    ([id], body) => {
      const subnet = find(db.subnets, id)
      const next = {
        ...subnet,
        ...body,
        subnetMask: Number(body.subnetMask ?? subnet.subnetMask),
      }
      check(subnetError(next.subnetIp, next.subnetMask))
      return Object.assign(subnet, next)
    },
  ],
  [
    'delete',
    /^\/subnet\/([^/]+)$/,
    ([id]) => {
      if (db.clients.some((c) => c.subnetId === id))
        throw new HttpError(400, 'Delete or move the clients of this subnet first')
      db.subnets = db.subnets.filter((s) => s.id !== id)
      return { status: 'deleted' }
    },
  ],

  // client
  ['get', /^\/client\/$/, () => db.clients.map(withRelations)],
  [
    'get',
    /^\/client\/([^/]+)\/my-clients$/,
    ([userId]) =>
      db.clients.filter((c) => c.userId === userId).map(withRelations),
  ],
  [
    'post',
    /^\/client\/$/,
    (_, body) => {
      if (!body.name) throw new HttpError(400, 'Name is required')
      if (!body.subnetId || !body.userId)
        throw new HttpError(400, 'Choose a subnet and a user')
      const subnet = find(db.subnets, body.subnetId)
      check(clientIpError(body.clientIp, subnet.subnetIp, subnet.subnetMask))
      if (db.clients.some((c) => c.clientIp === body.clientIp))
        throw new HttpError(400, 'This IP address is already in use')
      const client: Client = {
        id: newId(),
        name: body.name,
        clientIp: body.clientIp,
        subnetId: body.subnetId,
        userId: body.userId,
        publicKey: fakeKey(body.name),
        privateKeyRef: '',
        isEnabled: true,
      }
      db.clients.push(client)
      return withRelations(client)
    },
  ],
  [
    'put',
    /^\/client\/([^/]+)\/name$/,
    ([id], { name }) => {
      if (!name) throw new HttpError(400, 'Name is required')
      return withRelations(Object.assign(find(db.clients, id), { name }))
    },
  ],
  [
    'put',
    /^\/client\/([^/]+)\/address$/,
    ([id], { clientIp }) => {
      const client = find(db.clients, id)
      const subnet = find(db.subnets, client.subnetId)
      check(clientIpError(clientIp, subnet.subnetIp, subnet.subnetMask))
      return withRelations(Object.assign(client, { clientIp }))
    },
  ],
  [
    'post',
    /^\/client\/([^/]+)\/(enable|disable)$/,
    ([id, action]) => {
      find(db.clients, id).isEnabled = action === 'enable'
      return { clientId: id, status: `${action}d` }
    },
  ],
  [
    'delete',
    /^\/client\/([^/]+)$/,
    ([id]) => {
      db.clients = db.clients.filter((c) => c.id !== id)
      return { clientId: id, status: 'deleted' }
    },
  ],
  [
    'get',
    /^\/client\/([^/]+)\/qrcode$/,
    ([id]) => ({ configuration: configuration(find(db.clients, id)) }),
  ],
  [
    'get',
    /^\/client\/([^/]+)\/configuration$/,
    ([id]) => configuration(find(db.clients, id)),
  ],
]

const answer = (config: InternalAxiosRequestConfig) => {
  const method = (config.method ?? 'get').toLowerCase()
  const path = (config.url ?? '').replace(/^\/demo-api/, '')
  const body =
    typeof config.data === 'string' ? JSON.parse(config.data) : config.data
  const token = String(config.headers.get('Authorization') ?? '').replace(
    'Bearer ',
    ''
  )

  for (const [routeMethod, pattern, handler] of routes) {
    const match = routeMethod === method && path.match(pattern)
    if (match) return handler(match.slice(1), body ?? {}, token)
  }
  throw new HttpError(404, `No demo answer for ${method} ${path}`)
}

export const demoAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, LATENCY))

  const respond = (status: number, data: unknown): AxiosResponse => ({
    status,
    statusText: '',
    // a copy, so that the page cannot change the demo state by accident
    data: JSON.parse(JSON.stringify(data)),
    headers: { 'content-type': 'text/plain' },
    config,
    request: null,
  })

  try {
    return respond(200, answer(config))
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500
    const detail = (error as Error).message
    throw new AxiosError(
      detail,
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      respond(status, { detail })
    )
  }
}
