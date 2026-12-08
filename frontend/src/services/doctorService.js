import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

export const doctorService = {
  async getAll() {
    if (!USE_MOCK) {
      return httpRequest('/staff/doctors')
    }
    await simulateDelay(230)
    return [...mockStore.doctors]
  },

  async create(payload) {
    if (!USE_MOCK) {
      return httpRequest('/staff/doctors', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }

    await simulateDelay(250)
    const service = mockStore.services.find((item) => item.id === payload.serviceId)
    const created = {
      id: `DOK-${String(mockStore.doctors.length + 1).padStart(2, '0')}`,
      name: payload.name,
      specialty: payload.specialty,
      serviceId: payload.serviceId,
      clinicName: service ? service.name : payload.clinicName || '-',
      sipNumber: payload.sipNumber,
      status: payload.status || 'Aktif',
      practiceDays: payload.practiceDays || [],
      practiceHours: payload.practiceHours || '08:00 - 14:00',
      photoUrl: payload.photoUrl || '',
      phone: payload.phone || '-',
    }
    mockStore.doctors = [created, ...mockStore.doctors]
    return created
  },

  async update(id, payload) {
    if (!USE_MOCK) {
      return httpRequest(`/staff/doctors/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }

    await simulateDelay(230)
    const index = mockStore.doctors.findIndex((item) => item.id === id)
    if (index === -1) {
      throw new Error('Data dokter tidak ditemukan.')
    }
    const service = mockStore.services.find((item) => item.id === payload.serviceId)
    const updated = {
      ...mockStore.doctors[index],
      ...payload,
      clinicName: service ? service.name : payload.clinicName || mockStore.doctors[index].clinicName,
    }
    mockStore.doctors[index] = updated
    return updated
  },

  async remove(id) {
    if (!USE_MOCK) {
      return httpRequest(`/staff/doctors/${id}`, { method: 'DELETE' })
    }

    await simulateDelay(200)
    const exists = mockStore.doctors.some((item) => item.id === id)
    if (!exists) {
      throw new Error('Data dokter tidak ditemukan.')
    }
    mockStore.doctors = mockStore.doctors.filter((item) => item.id !== id)
    return { deleted: true }
  },
}
