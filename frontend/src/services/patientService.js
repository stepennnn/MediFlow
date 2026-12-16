import {
  USE_MOCK,
  buildQueryString,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

export function adaptPatientFromApi(apiPatient) {
  return {
    id: String(apiPatient.id),
    name: apiPatient.name || '-',
    mrn: apiPatient.mrn || '-',
    nik: apiPatient.nik || '-',
    phone: apiPatient.phone || '',
    email: apiPatient.email || '-',
    gender: apiPatient.gender || '-',
    status: apiPatient.status || 'Aktif',
    registrationDate: apiPatient.registration_date || '',
    birthDate: apiPatient.birth_date || '',
    address: apiPatient.address || '',
    patientCategory: apiPatient.patient_category || '-',
    insurance: apiPatient.insurance || '-',
    totalVisits: apiPatient.total_visits != null ? Number(apiPatient.total_visits) : null,
    allergies: apiPatient.allergies || '',
    visitHistory: Array.isArray(apiPatient.visit_history) ? apiPatient.visit_history : [],
  }
}

function cleanOptionalText(value) {
  if (value === undefined) return undefined
  const trimmed = String(value ?? '').trim()
  if (!trimmed || trimmed === '-') return null
  return trimmed
}

export function adaptPatientToApi(payload = {}) {
  const body = {}

  if (payload.name !== undefined) {
    body.name = String(payload.name || '').trim()
  }
  if (payload.email !== undefined) {
    body.email = String(payload.email || '').trim()
  }
  if (payload.phone !== undefined) {
    body.phone = cleanOptionalText(payload.phone)
  }
  if (payload.birthDate !== undefined || payload.birth_date !== undefined) {
    body.birth_date = cleanOptionalText(payload.birthDate ?? payload.birth_date)
  }
  if (payload.gender !== undefined && ['Laki-laki', 'Perempuan'].includes(payload.gender)) {
    body.gender = payload.gender
  }
  if (payload.address !== undefined) {
    body.address = cleanOptionalText(payload.address)
  }
  if (payload.mrn !== undefined) {
    body.mrn = cleanOptionalText(payload.mrn)
  }
  if (payload.nik !== undefined) {
    body.nik = cleanOptionalText(payload.nik)
  }
  if (payload.status !== undefined && ['Aktif', 'Nonaktif'].includes(payload.status)) {
    body.status = payload.status
  }

  return body
}

function buildPatientQuery(params = {}) {
  const query = {}
  if (params.search?.trim()) {
    query.search = params.search.trim()
  }
  if (params.status && params.status !== 'ALL') {
    query.status = params.status
  }
  return buildQueryString(query)
}

export const patientService = {
  async getAll(params = {}) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/patients${buildPatientQuery(params)}`)
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptPatientFromApi)
    }
    await simulateDelay(240)
    return [...mockStore.patients]
  },

  async update(id, payload) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/patients/${id}`, {
        method: 'PUT',
        body: JSON.stringify(adaptPatientToApi(payload)),
      })
      return adaptPatientFromApi(unwrapData(response))
    }

    await simulateDelay(230)
    const index = mockStore.patients.findIndex((item) => item.id === id)
    if (index === -1) {
      throw new Error('Data pasien tidak ditemukan.')
    }

    const updated = {
      ...mockStore.patients[index],
      ...payload,
    }
    mockStore.patients[index] = updated
    return updated
  },
}
