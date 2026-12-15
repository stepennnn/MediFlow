import {
  CLINIC_SERVICES,
  DOCTORS,
  PATIENTS,
  QUEUE_ITEMS,
  REPORT_DATASETS,
  RESERVATIONS,
  SCHEDULES,
  STAFF_ACCOUNTS,
  WEEKLY_VISITS,
} from '../data/mockData'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const clone = (value) => JSON.parse(JSON.stringify(value))

export const mockStore = {
  staffAccounts: clone(STAFF_ACCOUNTS),
  services: clone(CLINIC_SERVICES),
  doctors: clone(DOCTORS),
  schedules: clone(SCHEDULES),
  patients: clone(PATIENTS),
  reservations: clone(RESERVATIONS),
  queue: clone(QUEUE_ITEMS),
  weeklyVisits: clone(WEEKLY_VISITS),
  reports: clone(REPORT_DATASETS),
}

export function simulateDelay(ms = 240) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === 'ALL') {
      return
    }
    searchParams.set(key, String(value))
  })
  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

export function unwrapData(payload) {
  if (
    payload !== null &&
    typeof payload === 'object' &&
    !Array.isArray(payload) &&
    'success' in payload &&
    'data' in payload
  ) {
    return payload.data
  }
  return payload
}

function extractErrorMessage(status, errorPayload) {
  if (status === 422 && errorPayload?.errors && typeof errorPayload.errors === 'object') {
    const firstFieldErrors = Object.values(errorPayload.errors).flat().filter(Boolean)
    if (firstFieldErrors.length > 0) {
      return firstFieldErrors[0]
    }
  }

  if (errorPayload?.message) {
    return errorPayload.message
  }

  if (status === 401) {
    return 'Sesi tidak valid atau Anda belum login. Silakan login kembali.'
  }

  if (status === 403) {
    return 'Anda tidak memiliki akses untuk fitur ini.'
  }

  if (status === 404) {
    return 'Data yang diminta tidak ditemukan.'
  }

  if (status === 409) {
    return 'Operasi ditolak karena konflik data atau masih terhubung dengan data lain.'
  }

  if (status >= 500) {
    return 'Terjadi kesalahan pada server.'
  }

  return `Permintaan gagal dengan status ${status}.`
}

async function sendRequest(endpoint, options, tokenKey) {
  const token = tokenKey ? localStorage.getItem(tokenKey) || sessionStorage.getItem(tokenKey) : null
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    })
  } catch {
    const networkError = new Error(
      'Tidak dapat terhubung ke server backend. Pastikan server Laravel sedang berjalan.'
    )
    networkError.isNetworkError = true
    throw networkError
  }

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}))
    const error = new Error(extractErrorMessage(response.status, errorPayload))
    error.status = response.status
    error.errors = errorPayload?.errors || null
    throw error
  }

  if (response.status === 204) return null
  return response.json()
}

export function publicHttpRequest(endpoint, options = {}) {
  return sendRequest(endpoint, options, null)
}

export function httpRequest(endpoint, options = {}) {
  return sendRequest(endpoint, options, 'mediflow_staff_token')
}

export function patientHttpRequest(endpoint, options = {}) {
  return sendRequest(endpoint, options, 'mediflow_patient_token')
}
