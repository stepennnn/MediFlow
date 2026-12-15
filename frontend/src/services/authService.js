import { USE_MOCK, httpRequest, mockStore, simulateDelay, unwrapData } from './apiClient'

const SESSION_KEY = 'mediflow_staff_session'
const TOKEN_KEY = 'mediflow_staff_token'

export const authService = {
  async login({ identifier, password, remember }) {
    if (!USE_MOCK) {
      const response = await httpRequest('/staff/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      })
      const result = unwrapData(response)
      const storage = remember ? localStorage : sessionStorage
      const otherStorage = remember ? sessionStorage : localStorage
      otherStorage.removeItem(SESSION_KEY)
      otherStorage.removeItem(TOKEN_KEY)
      storage.setItem(SESSION_KEY, JSON.stringify(result.user))
      storage.setItem(TOKEN_KEY, result.token)
      return result.user
    }

    await simulateDelay(350)
    const normalized = String(identifier || '').trim().toLowerCase()
    const matched = mockStore.staffAccounts.find(
      (account) =>
        (account.email.toLowerCase() === normalized || account.id.toLowerCase() === normalized) &&
        account.password === password
    )

    if (!matched) {
      throw new Error('Email/ID Petugas atau kata sandi tidak sesuai.')
    }

    const user = {
      id: matched.id,
      email: matched.email,
      name: matched.name,
      role: matched.role,
      shift: matched.shift,
      unit: matched.unit,
      phone: matched.phone,
    }

    const storage = remember ? localStorage : sessionStorage
    const otherStorage = remember ? sessionStorage : localStorage
    otherStorage.removeItem(SESSION_KEY)
    otherStorage.removeItem(TOKEN_KEY)
    storage.setItem(SESSION_KEY, JSON.stringify(user))
    storage.setItem(TOKEN_KEY, `mock-token-${matched.id}`)

    return user
  },

  getCurrentSession() {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },

  async logout() {
    if (!USE_MOCK) {
      await httpRequest('/staff/logout', { method: 'POST' }).catch(() => null)
    }
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },
}
