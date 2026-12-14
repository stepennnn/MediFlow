import {
  USE_MOCK,
  buildQueryString,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

const QUEUE_STATUS_MAP = {
  waiting: 'Menunggu',
  calling: 'Sedang Dipanggil',
  examining: 'Sedang Diperiksa',
  skipped: 'Dilewati',
  completed: 'Selesai',
}

export function adaptQueueItemFromApi(apiItem) {
  const rawStatus = String(apiItem?.status || '').trim()

  return {
    id: String(apiItem.id),
    scheduleId: apiItem.schedule_id != null ? String(apiItem.schedule_id) : null,
    queueNumber: apiItem.queue_number || '-',
    patientName: apiItem.patient_name || '-',
    mrn: apiItem.mrn || '-',
    bookingCode: apiItem.booking_code || '-',
    doctorName: apiItem.doctor_name || '-',
    serviceId: apiItem.clinic_id != null ? String(apiItem.clinic_id) : '',
    clinicId: apiItem.clinic_id != null ? String(apiItem.clinic_id) : '',
    clinicName: apiItem.clinic_name || '-',
    room: apiItem.room || '-',
    date: apiItem.date || '',
    status: QUEUE_STATUS_MAP[rawStatus.toLowerCase()] || rawStatus || 'Menunggu',
    calledAt: apiItem.called_at || null,
    registeredAt: apiItem.registered_at || '-',
    priority: apiItem.priority || '-',
    estimatedTurn: apiItem.estimated_turn || '-',
    complaint: apiItem.complaint || '-',
    vitalNotes: apiItem.vital_notes || '-',
  }
}

function buildQueueQuery(filters = {}) {
  const query = {}
  const clinicFilter = filters.clinicId ?? filters.clinic_id ?? filters.serviceId
  if (clinicFilter && clinicFilter !== 'ALL') {
    query.clinic_id = clinicFilter
  }
  if (filters.date) {
    query.date = filters.date
  }
  return buildQueryString(query)
}

export const queueService = {
  async getAll(filters = {}) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/queue${buildQueueQuery(filters)}`)
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptQueueItemFromApi)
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
      const response = await httpRequest(`/staff/queue/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      })
      return adaptQueueItemFromApi(unwrapData(response))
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

  async callNext(serviceId = 'ALL', date = '') {
    if (!USE_MOCK) {
      const payload = { clinic_id: serviceId }
      if (date) {
        payload.date = date
      }
      const response = await httpRequest('/staff/queue/call-next', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      return adaptQueueItemFromApi(unwrapData(response))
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
