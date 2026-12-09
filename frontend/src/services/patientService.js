import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

export const patientService = {
  async getAll() {
    if (!USE_MOCK) {
      return httpRequest('/staff/patients')
    }
    await simulateDelay(240)
    return [...mockStore.patients]
  },

  async update(id, payload) {
    if (!USE_MOCK) {
      return httpRequest(`/staff/patients/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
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
