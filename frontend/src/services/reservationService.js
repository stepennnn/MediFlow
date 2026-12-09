import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

export const reservationService = {
  async getAll() {
    if (!USE_MOCK) {
      return httpRequest('/staff/reservations')
    }
    await simulateDelay(240)
    return [...mockStore.reservations]
  },

  async updateStatus(id, payload) {
    if (!USE_MOCK) {
      return httpRequest(`/staff/reservations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
    }

    await simulateDelay(220)
    const index = mockStore.reservations.findIndex((item) => item.id === id)
    if (index === -1) {
      throw new Error('Data reservasi tidak ditemukan.')
    }

    const updated = {
      ...mockStore.reservations[index],
      status: payload.status,
      staffNote: payload.staffNote ?? mockStore.reservations[index].staffNote,
    }

    mockStore.reservations[index] = updated
    return updated
  },
}
