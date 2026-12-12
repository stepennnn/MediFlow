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


async function sendRequest(endpoint, options, tokenKey) {
  const token =
    localStorage.getItem(tokenKey) ||
    sessionStorage.getItem(tokenKey)

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}))
    throw new Error(
      errorPayload.message || `Permintaan gagal dengan status ${response.status}`
    )
  }

  if (response.status === 204) return null
  return response.json()
}

export function httpRequest(endpoint, options = {}) {
  return sendRequest(endpoint, options, 'mediflow_staff_token')
}

export function patientHttpRequest(endpoint, options = {}) {
  return sendRequest(endpoint, options, 'mediflow_patient_token')
}
