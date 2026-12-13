import {
  USE_MOCK,
  buildQueryString,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

function getDayNameFromDate(dateStr) {
  if (!dateStr) return '-'
  const [year, month, day] = String(dateStr).split('-').map(Number)
  const date = year && month && day ? new Date(year, month - 1, day) : new Date(dateStr)
  if (Number.isNaN(date.getTime())) return 'Senin'
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date)
}

export function adaptScheduleFromApi(apiSchedule) {
  const clinicId = String(apiSchedule.clinic_id)
  const date = apiSchedule.date || ''
  const quota = Number(apiSchedule.quota ?? 0)
  const filled = Number(apiSchedule.filled ?? 0)

  return {
    id: String(apiSchedule.id),
    doctorId: String(apiSchedule.doctor_id),
    doctorName: apiSchedule.doctor?.name || '-',
    doctorSpecialty: apiSchedule.doctor?.specialty || '',
    serviceId: clinicId,
    clinicId,
    clinicName: apiSchedule.clinic?.name || '-',
    date,
    dayName: apiSchedule.day_name || getDayNameFromDate(date),
    sessionName: apiSchedule.session_name || 'Sesi Pagi',
    startTime: String(apiSchedule.start_time || '').slice(0, 5),
    endTime: String(apiSchedule.end_time || '').slice(0, 5),
    room: apiSchedule.room || apiSchedule.clinic?.room || '-',
    quota,
    filled,
    remainingQuota: Number(apiSchedule.remaining_quota ?? Math.max(0, quota - filled)),
    status: apiSchedule.status || 'Tersedia',
    createdAt: apiSchedule.created_at || null,
    updatedAt: apiSchedule.updated_at || null,
  }
}

export function adaptScheduleToApi(payload) {
  return {
    doctor_id: Number(payload.doctorId ?? payload.doctor_id),
    clinic_id: Number(payload.serviceId ?? payload.clinicId ?? payload.clinic_id),
    date: payload.date,
    session_name: String(payload.sessionName ?? payload.session_name ?? 'Sesi Pagi').trim(),
    start_time: String(payload.startTime ?? payload.start_time ?? '').slice(0, 5),
    end_time: String(payload.endTime ?? payload.end_time ?? '').slice(0, 5),
    room: payload.room?.trim() && payload.room.trim() !== '-' ? payload.room.trim() : null,
    quota: Math.max(1, Math.round(Number(payload.quota ?? 1))),
    status: payload.status || 'Tersedia',
  }
}

function buildScheduleQuery(params = {}) {
  const query = {}
  if (params.search?.trim()) {
    query.search = params.search.trim()
  }
  if (params.doctorId && params.doctorId !== 'ALL') {
    query.doctor_id = params.doctorId
  }
  const clinicId = params.clinicId ?? params.serviceId
  if (clinicId && clinicId !== 'ALL') {
    query.clinic_id = clinicId
  }
  if (params.date) {
    query.date = params.date
  }
  if (params.status && params.status !== 'ALL') {
    query.status = params.status
  }
  return buildQueryString(query)
}

export const scheduleService = {
  async getAll(params = {}) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/schedules${buildScheduleQuery(params)}`)
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptScheduleFromApi)
    }

    await simulateDelay(230)
    const search = String(params.search || '').trim().toLowerCase()
    const clinicFilter = params.clinicId ?? params.serviceId
    return mockStore.schedules.filter((item) => {
      const matchesClinic =
        !clinicFilter || clinicFilter === 'ALL' || String(item.serviceId) === String(clinicFilter)
      const matchesDoctor =
        !params.doctorId || params.doctorId === 'ALL' || String(item.doctorId) === String(params.doctorId)
      const matchesDate = !params.date || item.date === params.date
      const matchesStatus = !params.status || params.status === 'ALL' || item.status === params.status
      const matchesSearch =
        !search ||
        item.doctorName.toLowerCase().includes(search) ||
        item.clinicName.toLowerCase().includes(search) ||
        item.room.toLowerCase().includes(search)
      return matchesClinic && matchesDoctor && matchesDate && matchesStatus && matchesSearch
    })
  },

  async getById(id) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/schedules/${id}`)
      return adaptScheduleFromApi(unwrapData(response))
    }

    await simulateDelay(180)
    const found = mockStore.schedules.find((item) => String(item.id) === String(id))
    if (!found) {
      throw new Error('Data jadwal praktik tidak ditemukan.')
    }
    return { ...found }
  },

  async create(payload) {
    if (!USE_MOCK) {
      const response = await httpRequest('/staff/schedules', {
        method: 'POST',
        body: JSON.stringify(adaptScheduleToApi(payload)),
      })
      return adaptScheduleFromApi(unwrapData(response))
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
      const response = await httpRequest(`/staff/schedules/${id}`, {
        method: 'PUT',
        body: JSON.stringify(adaptScheduleToApi(payload)),
      })
      return adaptScheduleFromApi(unwrapData(response))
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
      await httpRequest(`/staff/schedules/${id}`, { method: 'DELETE' })
      return { deleted: true }
    }
    await simulateDelay(200)
    mockStore.schedules = mockStore.schedules.filter((item) => item.id !== id)
    return { deleted: true }
  },
}
