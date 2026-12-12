import {
  LIVE_CLINIC_PANELS,
  PATIENT_ACCOUNTS,
  PATIENT_CLINICS,
  PATIENT_DOCTORS,
  PATIENT_QUEUE_RECORDS,
  PATIENT_RESERVATIONS,
} from '../data/patientMockData'
import { USE_MOCK, patientHttpRequest, simulateDelay } from './apiClient'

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
      const result = await patientHttpRequest('/patient/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, remember }),
      })
      const storage = remember ? localStorage : sessionStorage
      storage.setItem(SESSION_KEY, JSON.stringify(result.user))
      storage.setItem(TOKEN_KEY, result.token)
      return result.user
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

    const storage = remember ? localStorage : sessionStorage
    const otherStorage = remember ? sessionStorage : localStorage
    otherStorage.removeItem(SESSION_KEY)
    otherStorage.removeItem(TOKEN_KEY)
    storage.setItem(SESSION_KEY, JSON.stringify(user))
    storage.setItem(TOKEN_KEY, `mock-patient-token-${matched.id}`)
    return user
  },

  async register(payload) {
    if (!USE_MOCK) {
      const result = await patientHttpRequest('/patient/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      return result.user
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

  async updateProfile(userId, payload) {
    if (!USE_MOCK) {
      return patientHttpRequest('/patient/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }

    await simulateDelay(260)
    const idx = patientStore.accounts.findIndex((item) => item.id === userId)
    if (idx !== -1) {
      patientStore.accounts[idx] = { ...patientStore.accounts[idx], ...payload }
    }
    const current = this.getCurrentSession() || patientStore.accounts[0]
    const updated = { ...current, ...payload }
    if (localStorage.getItem(SESSION_KEY)) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    }
    if (sessionStorage.getItem(SESSION_KEY)) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    }
    return updated
  },

  async updatePassword(userId, { currentPassword, newPassword }) {
    if (!USE_MOCK) {
      return patientHttpRequest('/patient/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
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
      return patientHttpRequest('/public/clinics')
    }
    await simulateDelay(160)
    return clone(patientStore.clinics)
  },

  async getDoctors() {
    if (!USE_MOCK) {
      return patientHttpRequest('/public/doctors')
    }
    await simulateDelay(200)
    return clone(patientStore.doctors)
  },

  async getLiveQueuePanels() {
    if (!USE_MOCK) {
      return patientHttpRequest('/public/queue/panels')
    }
    await simulateDelay(180)
    return clone(patientStore.livePanels)
  },

  async lookupBookingQueue(code) {
    if (!USE_MOCK) {
      return patientHttpRequest(`/public/queue/lookup?code=${encodeURIComponent(code)}`)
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
      return patientHttpRequest('/patient/reservations', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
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

  async getReservations() {
    if (!USE_MOCK) {
      return patientHttpRequest('/patient/reservations')
    }
    await simulateDelay(200)
    return clone(patientStore.reservations)
  },

  async getTicketByCode(rawCode) {
    if (!USE_MOCK) {
      return patientHttpRequest(`/patient/tickets/${encodeURIComponent(rawCode)}`)
    }
    await simulateDelay(180)
    const clean = decodeURIComponent(String(rawCode || '')).replace(/^#/, '').toUpperCase()
    const match =
      patientStore.reservations.find(
        (item) => item.bookingCode.replace(/^#/, '').toUpperCase() === clean
      ) || patientStore.reservations[0]
    return clone(match)
  },
}
