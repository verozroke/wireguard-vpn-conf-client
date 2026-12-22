// localStorage can be blocked when the app is opened inside an iframe, then the
// token lives in memory.
let memory: string | null = null

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem('token') ?? memory
    } catch {
      return memory
    }
  },
  set(token: string) {
    memory = token
    try {
      localStorage.setItem('token', token)
    } catch {
      // kept in memory
    }
  },
  remove() {
    memory = null
    try {
      localStorage.removeItem('token')
    } catch {
      // nothing to remove
    }
  },
}

// Text that FastAPI sent with an error, if there is one.
export const apiDetail = (error: unknown): string | undefined => {
  const detail = (error as { response?: { data?: { detail?: unknown } } })
    ?.response?.data?.detail
  return typeof detail === 'string' ? detail : undefined
}
