import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

function getDayNameFromDate(dateStr) {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return 'Senin'
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date)
}

export const scheduleService = {
  async getAll() {
    if (!USE_MOCK) {
      return httpRequest('/staff/schedules')
    }
    await simulateDelay(230)
    return [...mockStore.schedules]
  },

  async create(payload) {
    if (!USE_MOCK) {
      return httpRequest('/staff/schedules', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }

    await simulateDelay(250)
    const doctor = mockStore.doctors.find((item) => item.id === payload.doctorId)
    const service = mockStore.services.find((item) => item.id === payload.serviceId)
    const quota = Number(payload.quota || 20)
    const filled = Number(payload.filled || 0)

    const created = {
      id: `JDW-${String(mockStore.schedules.length + 1).padStart(2, '0')}`,
      doctorId: payload.doctorId,
      doctorName: doctor ? doctor.name : payload.doctorName || '-',
      serviceId: payload.serviceId,
      clinicName: service ? service.name : payload.clinicName || '-',
      date: payload.date,
      dayName: getDayNameFromDate(payload.date),
      sessionName: payload.sessionName || 'Sesi Pagi',
      startTime: payload.startTime,
      endTime: payload.endTime,
      room: payload.room || service?.room || 'Ruang 101',
      quota,
      filled,
      status: payload.status || (filled >= quota ? 'Penuh' : 'Tersedia'),
    }

    mockStore.schedules = [created, ...mockStore.schedules]
    return created
  },

  async update(id, payload) {
    if (!USE_MOCK) {
      return httpRequest(`/staff/schedules/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }

    await simulateDelay(220)
    const index = mockStore.schedules.findIndex((item) => item.id === id)
    if (index === -1) {
      throw new Error('Data jadwal praktik tidak ditemukan.')
    }

    const doctor = mockStore.doctors.find((item) => item.id === payload.doctorId)
    const service = mockStore.services.find((item) => item.id === payload.serviceId)
    const existing = mockStore.schedules[index]
    const updatedDate = payload.date || existing.date

    const updated = {
      ...existing,
      ...payload,
      doctorName: doctor ? doctor.name : existing.doctorName,
      clinicName: service ? service.name : existing.clinicName,
      dayName: getDayNameFromDate(updatedDate),
      quota: Number(payload.quota ?? existing.quota),
      filled: Number(payload.filled ?? existing.filled),
    }

    mockStore.schedules[index] = updated
    return updated
  },

  async remove(id) {
    if (!USE_MOCK) {
      return httpRequest(`/staff/schedules/${id}`, { method: 'DELETE' })
    }
    await simulateDelay(200)
    mockStore.schedules = mockStore.schedules.filter((item) => item.id !== id)
    return { deleted: true }
  },
}
