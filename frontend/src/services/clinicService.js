import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

export const clinicService = {
  async getAll() {
    if (!USE_MOCK) {
      return httpRequest('/staff/services')
    }
    await simulateDelay(220)
    return [...mockStore.services]
  },

  async create(payload) {
    if (!USE_MOCK) {
      return httpRequest('/staff/services', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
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
      return httpRequest(`/staff/services/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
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
      return httpRequest(`/staff/services/${id}`, { method: 'DELETE' })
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
