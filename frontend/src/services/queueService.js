import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

export const queueService = {
  async getAll(filters = {}) {
    if (!USE_MOCK) {
      const params = new URLSearchParams(filters).toString()
      return httpRequest(`/staff/queue${params ? `?${params}` : ''}`)
    }

    await simulateDelay(240)
    let items = [...mockStore.queue]
    if (filters.serviceId && filters.serviceId !== 'ALL') {
      items = items.filter((item) => item.serviceId === filters.serviceId)
    }
    return items
  },

  async updateStatus(id, nextStatus) {
    if (!USE_MOCK) {
      return httpRequest(`/staff/queue/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      })
    }

    await simulateDelay(200)
    const targetIndex = mockStore.queue.findIndex((item) => item.id === id)
    if (targetIndex === -1) {
      throw new Error('Data antrean tidak ditemukan.')
    }

    const now = new Date()
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    const current = mockStore.queue[targetIndex]

    if (nextStatus === 'Sedang Dipanggil') {
      mockStore.queue = mockStore.queue.map((item) =>
        item.status === 'Sedang Dipanggil' && item.serviceId === current.serviceId && item.id !== id
          ? { ...item, status: 'Menunggu' }
          : item
      )
    }

    const updated = {
      ...current,
      status: nextStatus,
      calledAt: nextStatus === 'Sedang Dipanggil' ? timeLabel : current.calledAt,
    }

    mockStore.queue[targetIndex] = updated
    return updated
  },

  async callNext(serviceId = 'ALL') {
    if (!USE_MOCK) {
      return httpRequest('/staff/queue/call-next', {
        method: 'POST',
        body: JSON.stringify({ serviceId }),
      })
    }

    await simulateDelay(220)
    const waitingCandidates = mockStore.queue.filter(
      (item) => item.status === 'Menunggu' && (serviceId === 'ALL' || item.serviceId === serviceId)
    )

    if (waitingCandidates.length === 0) {
      throw new Error('Tidak ada pasien dalam status Menunggu pada poliklinik terpilih.')
    }

    const nextCandidate = waitingCandidates[0]
    const now = new Date()
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    mockStore.queue = mockStore.queue.map((item) => {
      if (item.id === nextCandidate.id) {
        return { ...item, status: 'Sedang Dipanggil', calledAt: timeLabel }
      }
      if (item.status === 'Sedang Dipanggil' && item.serviceId === nextCandidate.serviceId) {
        return { ...item, status: 'Dilewati' }
      }
      return item
    })

    return mockStore.queue.find((item) => item.id === nextCandidate.id)
  },
}
