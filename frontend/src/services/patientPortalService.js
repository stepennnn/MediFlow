import {
  LIVE_CLINIC_PANELS,
  PATIENT_ACCOUNTS,
  PATIENT_CLINICS,
  PATIENT_DOCTORS,
  PATIENT_QUEUE_RECORDS,
  PATIENT_RESERVATIONS,
} from '../data/patientMockData'
import {
  USE_MOCK,
  patientHttpRequest,
  publicHttpRequest,
  simulateDelay,
  unwrapData,
} from './apiClient'

const SESSION_KEY = 'mediflow_patient_session'
const TOKEN_KEY = 'mediflow_patient_token'

const clone = (val) => JSON.parse(JSON.stringify(val))

const patientStore = {
  accounts: clone(PATIENT_ACCOUNTS),
  clinics: clone(PATIENT_CLINICS),
  doctors: clone(PATIENT_DOCTORS),
  livePanels: clone(LIVE_CLINIC_PANELS),
  queueRecords: clone(PATIENT_QUEUE_RECORDS),
  reservations: clone(PATIENT_RESERVATIONS),
}

const RESERVATION_STATUS_LABELS = {
  pending: 'Menunggu',
  confirmed: 'Dikonfirmasi',
  checked_in: 'Check-In',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
}

const QUEUE_STATUS_LABELS = {
  waiting: 'Menunggu Dipanggil',
  calling: 'Sedang Dipanggil',
  examining: 'Sedang Diperiksa',
  completed: 'Selesai Dilayani',
  skipped: 'Dilewati',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
}

function mapReservationStatus(status) {
  if (!status) return 'Dikonfirmasi'
  return RESERVATION_STATUS_LABELS[String(status).toLowerCase()] || status
}

function mapQueueStatus(status) {
  if (!status) return 'Menunggu Dipanggil'
  return QUEUE_STATUS_LABELS[String(status).toLowerCase()] || status
}

export function adaptPatientUserFromApi(apiUser) {
  if (!apiUser) return null
  return {
    id: Number(apiUser.id),
    name: apiUser.name || '',
    email: apiUser.email || '',
    mrn: apiUser.mrn || '-',
    category: 'Pasien Mandiri',
    phone: apiUser.phone || '',
    birthDate: apiUser.birth_date ? String(apiUser.birth_date).slice(0, 10) : '',
    gender: apiUser.gender || 'Laki-laki',
    address: apiUser.address || '',
    status: apiUser.status || 'Aktif',
    role: apiUser.role || 'pasien',
    updatedAt: apiUser.updated_at || null,
    verified: true,
  }
}

export function adaptPublicClinicFromApi(apiClinic) {
  return {
    id: Number(apiClinic.id),
    code: apiClinic.clinic_code || '',
    name: apiClinic.name || '',
    shortDesc: apiClinic.short_description || '',
    room: apiClinic.room || '-',
    fee: Number(apiClinic.fee ?? 0),
    dailyQuota: Number(apiClinic.daily_quota ?? 20),
    doctorCount: Number(apiClinic.doctors_count ?? 0),
    schedulesCount: Number(apiClinic.schedules_count ?? 0),
    status: apiClinic.status || 'Aktif',
    currentQueue: '-',
    nextQueue: '-',
  }
}

export function adaptSessionFromApi(apiSession) {
  const scheduleId = Number(apiSession.schedule_id ?? apiSession.id)
  return {
    id: scheduleId,
    scheduleId,
    date: apiSession.date || '',
    label: apiSession.label || 'Sesi Praktik',
    time: apiSession.hours || '',
    room: apiSession.room || '-',
    totalQuota: Number(apiSession.quota ?? 0),
    filled: Number(apiSession.filled ?? 0),
    remaining: Number(apiSession.remaining ?? 0),
    status: apiSession.status || 'Tersedia',
  }
}

export function adaptPublicDoctorFromApi(apiDoctor) {
  return {
    id: Number(apiDoctor.id),
    doctorCode: apiDoctor.doctor_code || '',
    clinicId: Number(apiDoctor.clinic_id),
    clinicName: apiDoctor.clinic_name || '-',
    name: apiDoctor.name || '',
    specialty: apiDoctor.specialty || '',
    room: apiDoctor.room || '-',
    phone: apiDoctor.phone || '',
    description: apiDoctor.description || '',
    status: apiDoctor.status || 'Aktif',
    scheduleDays: apiDoctor.schedule_days || '-',
    scheduleHours: apiDoctor.schedule_hours || '-',
    fee: Number(apiDoctor.fee ?? 0),
    experience: apiDoctor.experience || '',
    sipNumber: apiDoctor.sip_number || '-',
    remainingQuota: Number(apiDoctor.available_quota ?? 0),
    sessions: Array.isArray(apiDoctor.sessions) ? apiDoctor.sessions.map(adaptSessionFromApi) : [],
  }
}

export function adaptReservationFromApi(apiRes) {
  const rawBookingCode = String(apiRes.booking_code || '')
  const bookingCode = rawBookingCode.startsWith('#') ? rawBookingCode : `#${rawBookingCode}`

  return {
    id: Number(apiRes.id),
    scheduleId: apiRes.schedule_id ? Number(apiRes.schedule_id) : null,
    bookingCode,
    queueNumber: apiRes.queue_number || '-',
    patientName: apiRes.patient_name || '-',
    mrn: apiRes.mrn || '-',
    clinicId: Number(apiRes.clinic_id),
    clinicCode: apiRes.clinic_code || '',
    clinicName: apiRes.clinic_name || '-',
    doctorId: Number(apiRes.doctor_id),
    doctorCode: apiRes.doctor_code || '',
    doctorName: apiRes.doctor_name || '-',
    room: apiRes.room || '-',
    date: apiRes.date || apiRes.appointment_date || '',
    sessionLabel: apiRes.session_label || '-',
    timeSlot: apiRes.time_slot || '-',
    status: mapReservationStatus(apiRes.status ?? apiRes.reservation_status),
    rawStatus: apiRes.status ?? apiRes.reservation_status ?? null,
    queueStatus: mapQueueStatus(apiRes.queue_status),
    rawQueueStatus: apiRes.queue_status || null,
    fee: Number(apiRes.fee ?? 0),
    priorityLabel: 'Prioritas Terjadwal',
  }
}

export function adaptQueuePanelFromApi(apiPanel) {
  return {
    id: apiPanel.id || `PANEL-${apiPanel.clinic_id}`,
    clinicId: Number(apiPanel.clinic_id),
    clinicCode: apiPanel.clinic_code || '',
    clinicName: apiPanel.clinic_name || '-',
    currentNumber: apiPanel.current_number || '-',
    nextNumber: apiPanel.next_number || '-',
    room: apiPanel.room || '-',
    remaining:
      apiPanel.remaining === undefined || apiPanel.remaining === null
        ? null
        : Number(apiPanel.remaining),
    doctorName: apiPanel.doctor_name || '-',
  }
}

export function adaptQueueLookupFromApi(apiLookup) {
  const rawBookingCode = String(apiLookup.booking_code || '')
  const bookingCode = rawBookingCode.startsWith('#') ? rawBookingCode : `#${rawBookingCode}`

  return {
    bookingCode,
    queueNumber: apiLookup.queue_number || '-',
    patientName: apiLookup.patient_name || '-',
    mrn: apiLookup.mrn || '-',
    clinicId: Number(apiLookup.clinic_id),
    clinicCode: apiLookup.clinic_code || '',
    clinicName: apiLookup.clinic_name || '-',
    doctorName: apiLookup.doctor_name || '-',
    room: apiLookup.room || '-',
    reservationStatus: mapReservationStatus(apiLookup.reservation_status),
    rawReservationStatus: apiLookup.reservation_status || null,
    queueStatus: mapQueueStatus(apiLookup.queue_status),
    rawQueueStatus: apiLookup.queue_status || null,
    date: apiLookup.date || '',
    sessionLabel: apiLookup.session_label || '-',
    timeSlot: apiLookup.time_slot || '-',
    currentCalling: apiLookup.current_calling || '-',
    nextQueue: apiLookup.next_queue || '-',
    aheadCount: Number(apiLookup.ahead_count ?? 0),
    fee: Number(apiLookup.fee ?? 0),
    priorityLabel: 'Prioritas Terjadwal',
  }
}

function persistPatientSession(user, token = null, remember = null) {
  if (remember !== null) {
    const storage = remember ? localStorage : sessionStorage
    const otherStorage = remember ? sessionStorage : localStorage
    otherStorage.removeItem(SESSION_KEY)
    otherStorage.removeItem(TOKEN_KEY)
    storage.setItem(SESSION_KEY, JSON.stringify(user))
    if (token) {
      storage.setItem(TOKEN_KEY, token)
    }
    return
  }

  if (localStorage.getItem(SESSION_KEY)) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  }
  if (sessionStorage.getItem(SESSION_KEY)) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  }
}

export const patientPortalService = {
  getCurrentSession() {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },

  async login({ email, password, remember }) {
    if (!USE_MOCK) {
      const response = await publicHttpRequest('/patient/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      const data = unwrapData(response)
      const user = adaptPatientUserFromApi(data.user)
      persistPatientSession(user, data.token, Boolean(remember))
      return user
    }

    await simulateDelay(320)
    const normalized = String(email || '').trim().toLowerCase()
    const matched = patientStore.accounts.find(
      (acc) => acc.email.toLowerCase() === normalized && acc.password === password
    )

    if (!matched) {
      throw new Error('Email atau kata sandi pasien tidak sesuai.')
    }

    const user = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      mrn: matched.mrn,
      category: matched.category,
      phone: matched.phone,
      birthDate: matched.birthDate,
      gender: matched.gender,
      address: matched.address,
      verified: matched.verified,
    }

    persistPatientSession(user, `mock-patient-token-${matched.id}`, Boolean(remember))
    return user
  },

  async register(payload) {
    if (!USE_MOCK) {
      const response = await publicHttpRequest('/patient/register', {
        method: 'POST',
        body: JSON.stringify({
          name: String(payload.name || '').trim(),
          email: String(payload.email || '').trim(),
          password: payload.password,
          password_confirmation: payload.passwordConfirmation ?? payload.password,
          phone: String(payload.phone || '').trim(),
          birth_date: payload.birthDate ?? payload.birth_date,
          gender: payload.gender,
          address: String(payload.address || '').trim(),
        }),
      })
      const data = unwrapData(response)
      return adaptPatientUserFromApi(data.user)
    }

    await simulateDelay(360)
    const exists = patientStore.accounts.some(
      (acc) => acc.email.toLowerCase() === String(payload.email).trim().toLowerCase()
    )
    if (exists) {
      throw new Error('Email sudah terdaftar pada portal pasien MediFlow.')
    }

    const nextNum = 88220 + patientStore.accounts.length
    const newAccount = {
      id: `PAT-${String(patientStore.accounts.length + 1).padStart(2, '0')}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      password: payload.password,
      mrn: `MF-${nextNum}`,
      category: 'Pasien Mandiri',
      phone: payload.phone.trim(),
      birthDate: payload.birthDate,
      gender: payload.gender,
      address: payload.address.trim(),
      verified: true,
    }
    patientStore.accounts = [newAccount, ...patientStore.accounts]

    return {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      mrn: newAccount.mrn,
      category: newAccount.category,
      phone: newAccount.phone,
      birthDate: newAccount.birthDate,
      gender: newAccount.gender,
      address: newAccount.address,
      verified: true,
    }
  },

  async logout() {
    if (!USE_MOCK) {
      await patientHttpRequest('/patient/logout', { method: 'POST' }).catch(() => null)
    }
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },

  async getProfile() {
    if (!USE_MOCK) {
      const response = await patientHttpRequest('/patient/profile')
      const data = unwrapData(response)
      const user = adaptPatientUserFromApi(data.user)
      persistPatientSession(user)
      return user
    }
    await simulateDelay(160)
    return this.getCurrentSession() || clone(patientStore.accounts[0])
  },

  async updateProfile(userId, payload) {
    if (!USE_MOCK) {
      const response = await patientHttpRequest('/patient/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: String(payload.name || '').trim(),
          email: String(payload.email || '').trim(),
          phone: String(payload.phone || '').trim(),
          birth_date: payload.birthDate ?? payload.birth_date,
          gender: payload.gender,
          address: String(payload.address || '').trim(),
        }),
      })
      const data = unwrapData(response)
      const updated = adaptPatientUserFromApi(data.user)
      persistPatientSession(updated)
      return updated
    }

    await simulateDelay(260)
    const idx = patientStore.accounts.findIndex((item) => item.id === userId)
    if (idx !== -1) {
      patientStore.accounts[idx] = { ...patientStore.accounts[idx], ...payload }
    }
    const current = this.getCurrentSession() || patientStore.accounts[0]
    const updated = { ...current, ...payload }
    persistPatientSession(updated)
    return updated
  },

  async updatePassword(userId, { currentPassword, newPassword, confirmPassword }) {
    if (!USE_MOCK) {
      const response = await patientHttpRequest('/patient/password', {
        method: 'PUT',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword ?? newPassword,
        }),
      })
      return unwrapData(response) ?? { updated: true }
    }

    await simulateDelay(260)
    const idx = patientStore.accounts.findIndex((item) => item.id === userId)
    if (idx !== -1 && patientStore.accounts[idx].password !== currentPassword) {
      throw new Error('Kata sandi saat ini tidak sesuai.')
    }
    if (idx !== -1) {
      patientStore.accounts[idx].password = newPassword
    }
    return { updated: true }
  },

  async getClinics() {
    if (!USE_MOCK) {
      const response = await publicHttpRequest('/public/clinics')
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptPublicClinicFromApi)
    }
    await simulateDelay(160)
    return clone(patientStore.clinics)
  },

  async getDoctors() {
    if (!USE_MOCK) {
      const response = await publicHttpRequest('/public/doctors')
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptPublicDoctorFromApi)
    }
    await simulateDelay(200)
    return clone(patientStore.doctors)
  },

  async getLiveQueuePanels() {
    if (!USE_MOCK) {
      const response = await publicHttpRequest('/public/queue/panels')
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptQueuePanelFromApi)
    }
    await simulateDelay(180)
    return clone(patientStore.livePanels)
  },

  async lookupBookingQueue(code) {
    if (!USE_MOCK) {
      const clean = String(code || '').trim()
      if (!clean) {
        throw new Error('Masukkan kode booking terlebih dahulu.')
      }
      const response = await publicHttpRequest(`/public/queue/lookup?code=${encodeURIComponent(clean)}`)
      return adaptQueueLookupFromApi(unwrapData(response))
    }
    await simulateDelay(220)
    const clean = String(code || '').trim().replace(/^#/, '').toUpperCase()
    if (!clean) {
      throw new Error('Masukkan kode booking terlebih dahulu.')
    }
    const foundQueue = patientStore.queueRecords.find(
      (item) => item.bookingCode.replace(/^#/, '').toUpperCase() === clean
    )
    if (foundQueue) {
      return clone(foundQueue)
    }

    const foundReservation = patientStore.reservations.find(
      (item) => item.bookingCode.replace(/^#/, '').toUpperCase() === clean
    )
    if (foundReservation) {
      const panel = patientStore.livePanels.find((p) => p.clinicId === foundReservation.clinicId)
      return {
        bookingCode: foundReservation.bookingCode,
        queueNumber: foundReservation.queueNumber,
        patientName: foundReservation.patientName,
        mrn: foundReservation.mrn,
        clinicId: foundReservation.clinicId,
        clinicName: foundReservation.clinicName,
        doctorName: foundReservation.doctorName,
        room: foundReservation.room,
        reservationStatus: foundReservation.status,
        queueStatus: foundReservation.queueStatus,
        date: foundReservation.date,
        sessionLabel: foundReservation.sessionLabel,
        timeSlot: foundReservation.timeSlot,
        currentCalling: panel?.currentNumber || 'A-012',
        nextQueue: panel?.nextNumber || 'A-013',
        aheadCount: panel?.remaining ?? 2,
        fee: foundReservation.fee,
        priorityLabel: foundReservation.priorityLabel,
      }
    }

    throw new Error(`Kode booking "#${clean}" tidak ditemukan dalam antrean hari ini.`)
  },

  async createReservation(payload) {
    if (!USE_MOCK) {
      const scheduleId = Number(payload.schedule_id ?? payload.scheduleId)
      const response = await patientHttpRequest('/patient/reservations', {
        method: 'POST',
        body: JSON.stringify({
          schedule_id: scheduleId,
          patient_name: String(payload.patient_name ?? payload.patientName ?? '').trim(),
        }),
      })
      return adaptReservationFromApi(unwrapData(response))
    }

    await simulateDelay(300)
    const clinic = patientStore.clinics.find((c) => c.id === payload.clinicId)
    const doctor = patientStore.doctors.find((d) => d.id === payload.doctorId)
    const randomCode = `#MF-${Math.floor(992100 + Math.random() * 7800)}`
    const queuePrefix = clinic?.code || 'A'
    const nextNum = 15 + patientStore.reservations.length
    const queueNumber = `${queuePrefix}-${String(nextNum).padStart(3, '0')}`

    const created = {
      id: `PRV-${String(patientStore.reservations.length + 1).padStart(2, '0')}`,
      bookingCode: randomCode,
      queueNumber,
      patientName: payload.patientName || 'Bpk. Ahmad Fauzi',
      mrn: payload.mrn || 'MF-88219',
      clinicId: clinic?.id || payload.clinicId,
      clinicName: clinic?.name || payload.clinicName,
      doctorId: doctor?.id || payload.doctorId,
      doctorName: doctor?.name || payload.doctorName,
      room: doctor?.room || clinic?.room || 'Ruang 102',
      date: payload.date,
      sessionLabel: payload.sessionLabel,
      timeSlot: payload.timeSlot,
      status: 'Dikonfirmasi',
      queueStatus: 'Menunggu Dipanggil',
      fee: doctor?.fee || clinic?.fee || 250000,
      priorityLabel: 'Prioritas Terjadwal',
    }

    patientStore.reservations = [created, ...patientStore.reservations]
    patientStore.queueRecords = [
      {
        ...created,
        reservationStatus: 'Sudah Check-In',
        currentCalling: clinic?.currentQueue || 'A-012',
        nextQueue: clinic?.nextQueue || 'A-013',
        aheadCount: clinic?.waitingCount ?? 2,
      },
      ...patientStore.queueRecords,
    ]

    return clone(created)
  },

  async cancelReservation(reservationId) {
    if (!USE_MOCK) {
      const response = await patientHttpRequest(`/patient/reservations/${reservationId}/cancel`, {
        method: 'POST',
      })
      return adaptReservationFromApi(unwrapData(response))
    }

    await simulateDelay(240)
    const idx = patientStore.reservations.findIndex((item) => String(item.id) === String(reservationId))
    if (idx === -1) {
      throw new Error('Data reservasi tidak ditemukan.')
    }
    patientStore.reservations[idx] = {
      ...patientStore.reservations[idx],
      status: 'Dibatalkan',
      queueStatus: 'Dibatalkan',
    }
    return clone(patientStore.reservations[idx])
  },

  async getReservations() {
    if (!USE_MOCK) {
      const response = await patientHttpRequest('/patient/reservations')
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptReservationFromApi)
    }
    await simulateDelay(200)
    return clone(patientStore.reservations)
  },

  async getTicketByCode(rawCode) {
    if (!USE_MOCK) {
      const clean = String(rawCode || '').replace(/^#/, '').trim()
      const response = await patientHttpRequest(`/patient/tickets/${encodeURIComponent(clean)}`)
      return adaptReservationFromApi(unwrapData(response))
    }
    await simulateDelay(180)
    const clean = String(rawCode || '').replace(/^#/, '').trim().toUpperCase()
    const match =
      patientStore.reservations.find(
        (item) => item.bookingCode.replace(/^#/, '').toUpperCase() === clean
      ) || patientStore.reservations[0]
    return clone(match)
  },
}
