import {
  USE_MOCK,
  buildQueryString,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

function parsePracticeDays(scheduleDays) {
  if (Array.isArray(scheduleDays)) {
    return scheduleDays.map((day) => String(day).trim()).filter(Boolean)
  }
  if (!scheduleDays) return []
  return String(scheduleDays)
    .split(',')
    .map((day) => day.trim())
    .filter(Boolean)
}

export function adaptDoctorFromApi(apiDoctor) {
  const clinicId = apiDoctor.clinic_id !== undefined && apiDoctor.clinic_id !== null
    ? String(apiDoctor.clinic_id)
    : ''

  return {
    id: String(apiDoctor.id),
    doctorCode: apiDoctor.doctor_code || '',
    name: apiDoctor.name || '',
    specialty: apiDoctor.specialty || '',
    serviceId: clinicId,
    clinicId,
    clinicName: apiDoctor.clinic?.name || '-',
    room: apiDoctor.room || apiDoctor.clinic?.room || '-',
    sipNumber: apiDoctor.sip_number || '-',
    status: apiDoctor.status || 'Aktif',
    practiceDays: parsePracticeDays(apiDoctor.schedule_days),
    practiceHours: apiDoctor.schedule_hours || '08:00 - 14:00',
    photoUrl: '',
    phone: apiDoctor.phone || '',
    description: apiDoctor.description || '',
    fee: Number(apiDoctor.fee ?? 0),
    totalQuota: Number(apiDoctor.total_quota ?? 0),
    experience: apiDoctor.experience || '',
    schedulesCount: Number(apiDoctor.schedules_count ?? 0),
    createdAt: apiDoctor.created_at || null,
    updatedAt: apiDoctor.updated_at || null,
  }
}

export function adaptDoctorToApi(payload) {
  const scheduleDays = Array.isArray(payload.practiceDays)
    ? payload.practiceDays.join(', ')
    : payload.schedule_days || null

  const sipRaw = String(payload.sipNumber ?? payload.sip_number ?? '').trim()

  return {
    clinic_id: Number(payload.serviceId ?? payload.clinicId ?? payload.clinic_id),
    name: String(payload.name || '').trim(),
    specialty: String(payload.specialty || '').trim(),
    room: payload.room?.trim() && payload.room.trim() !== '-' ? payload.room.trim() : null,
    phone: payload.phone?.trim() && payload.phone.trim() !== '-' ? payload.phone.trim() : null,
    description: payload.description?.trim() ? payload.description.trim() : null,
    status: payload.status || 'Aktif',
    schedule_days: scheduleDays,
    schedule_hours: payload.practiceHours?.trim() || payload.schedule_hours?.trim() || null,
    sip_number: sipRaw && sipRaw !== '-' ? sipRaw : null,
  }
}

function buildDoctorQuery(params = {}) {
  const query = {}
  if (params.search?.trim()) {
    query.search = params.search.trim()
  }
  if (params.specialty && params.specialty !== 'ALL') {
    query.specialty = params.specialty
  }
  if (params.clinicId && params.clinicId !== 'ALL') {
    query.clinic_id = params.clinicId
  }
  if (params.status && params.status !== 'ALL') {
    query.status = params.status
  }
  return buildQueryString(query)
}

export const doctorService = {
  async getAll(params = {}) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/doctors${buildDoctorQuery(params)}`)
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptDoctorFromApi)
    }

    await simulateDelay(230)
    const search = String(params.search || '').trim().toLowerCase()
    return mockStore.doctors.filter((doc) => {
      const matchesStatus = !params.status || params.status === 'ALL' || doc.status === params.status
      const matchesSpecialty =
        !params.specialty || params.specialty === 'ALL' || doc.specialty === params.specialty
      const matchesClinic =
        !params.clinicId || params.clinicId === 'ALL' || String(doc.serviceId) === String(params.clinicId)
      const matchesSearch =
        !search ||
        doc.name.toLowerCase().includes(search) ||
        doc.specialty.toLowerCase().includes(search) ||
        doc.sipNumber.toLowerCase().includes(search) ||
        doc.clinicName.toLowerCase().includes(search)
      return matchesStatus && matchesSpecialty && matchesClinic && matchesSearch
    })
  },

  async getById(id) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/doctors/${id}`)
      return adaptDoctorFromApi(unwrapData(response))
    }

    await simulateDelay(180)
    const found = mockStore.doctors.find((item) => String(item.id) === String(id))
    if (!found) {
      throw new Error('Data dokter tidak ditemukan.')
    }
    return { ...found }
  },

  async create(payload) {
    if (!USE_MOCK) {
      const response = await httpRequest('/staff/doctors', {
        method: 'POST',
        body: JSON.stringify(adaptDoctorToApi(payload)),
      })
      return adaptDoctorFromApi(unwrapData(response))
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
      const response = await httpRequest(`/staff/doctors/${id}`, {
        method: 'PUT',
        body: JSON.stringify(adaptDoctorToApi(payload)),
      })
      return adaptDoctorFromApi(unwrapData(response))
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
      await httpRequest(`/staff/doctors/${id}`, { method: 'DELETE' })
      return { deleted: true }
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
