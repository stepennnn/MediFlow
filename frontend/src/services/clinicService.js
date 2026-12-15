import {
  USE_MOCK,
  buildQueryString,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

export function adaptClinicFromApi(apiClinic) {
  return {
    id: String(apiClinic.id),
    code: apiClinic.clinic_code || '',
    name: apiClinic.name || '',
    fee: Number(apiClinic.fee ?? 0),
    dailyQuota: Number(apiClinic.daily_quota ?? 20),
    status: apiClinic.status || 'Aktif',
    description: apiClinic.short_description || '',
    room: apiClinic.room || '-',
    doctorsCount: Number(apiClinic.doctors_count ?? 0),
    schedulesCount: Number(apiClinic.schedules_count ?? 0),
    createdAt: apiClinic.created_at || null,
    updatedAt: apiClinic.updated_at || null,
  }
}

export function adaptClinicToApi(payload) {
  return {
    clinic_code: String(payload.code ?? payload.clinic_code ?? '').trim().toUpperCase(),
    name: String(payload.name || '').trim(),
    short_description: payload.description?.trim() ? payload.description.trim() : null,
    room: payload.room?.trim() && payload.room.trim() !== '-' ? payload.room.trim() : null,
    fee: Math.max(0, Math.round(Number(payload.fee ?? 0))),
    daily_quota: Math.max(1, Math.round(Number(payload.dailyQuota ?? payload.daily_quota ?? 20))),
    status: payload.status || 'Aktif',
  }
}

function buildClinicQuery(params = {}) {
  const query = {}
  if (params.search?.trim()) {
    query.search = params.search.trim()
  }
  if (params.status && params.status !== 'ALL') {
    query.status = params.status
  }
  return buildQueryString(query)
}

export const clinicService = {
  async getAll(params = {}) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/services${buildClinicQuery(params)}`)
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptClinicFromApi)
    }

    await simulateDelay(220)
    const search = String(params.search || '').trim().toLowerCase()
    return mockStore.services.filter((srv) => {
      const matchesStatus = !params.status || params.status === 'ALL' || srv.status === params.status
      const matchesSearch =
        !search ||
        srv.name.toLowerCase().includes(search) ||
        srv.code.toLowerCase().includes(search) ||
        srv.description.toLowerCase().includes(search)
      return matchesStatus && matchesSearch
    })
  },

  async getById(id) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/services/${id}`)
      return adaptClinicFromApi(unwrapData(response))
    }

    await simulateDelay(180)
    const found = mockStore.services.find((item) => String(item.id) === String(id))
    if (!found) {
      throw new Error('Data layanan poliklinik tidak ditemukan.')
    }
    return { ...found }
  },

  async create(payload) {
    if (!USE_MOCK) {
      const response = await httpRequest('/staff/services', {
        method: 'POST',
        body: JSON.stringify(adaptClinicToApi(payload)),
      })
      return adaptClinicFromApi(unwrapData(response))
    }

    await simulateDelay(240)
    const codeUpper = String(payload.code || '').toUpperCase()
    const duplicate = mockStore.services.some((item) => item.code.toUpperCase() === codeUpper)
    if (duplicate) {
      throw new Error(`Kode poli "${codeUpper}" sudah digunakan.`)
    }

    const created = {
      id: `SRV-${String(mockStore.services.length + 1).padStart(2, '0')}`,
      code: codeUpper,
      name: payload.name,
      fee: Number(payload.fee || 0),
      dailyQuota: Number(payload.dailyQuota || 20),
      status: payload.status || 'Aktif',
      description: payload.description || '',
      room: payload.room || 'Ruang Baru',
    }
    mockStore.services = [created, ...mockStore.services]
    return created
  },

  async update(id, payload) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/services/${id}`, {
        method: 'PUT',
        body: JSON.stringify(adaptClinicToApi(payload)),
      })
      return adaptClinicFromApi(unwrapData(response))
    }

    await simulateDelay(220)
    const index = mockStore.services.findIndex((item) => item.id === id)
    if (index === -1) {
      throw new Error('Data layanan poliklinik tidak ditemukan.')
    }
    const updated = {
      ...mockStore.services[index],
      ...payload,
      code: String(payload.code || mockStore.services[index].code).toUpperCase(),
      fee: Number(payload.fee ?? mockStore.services[index].fee),
      dailyQuota: Number(payload.dailyQuota ?? mockStore.services[index].dailyQuota),
    }
    mockStore.services[index] = updated
    return updated
  },

  async remove(id) {
    if (!USE_MOCK) {
      await httpRequest(`/staff/services/${id}`, { method: 'DELETE' })
      return { deleted: true }
    }

    await simulateDelay(200)
    const exists = mockStore.services.some((item) => item.id === id)
    if (!exists) {
      throw new Error('Data layanan poliklinik tidak ditemukan.')
    }
    mockStore.services = mockStore.services.filter((item) => item.id !== id)
    return { deleted: true }
  },
}
