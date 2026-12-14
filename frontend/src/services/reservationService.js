import {
  USE_MOCK,
  buildQueryString,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

const RESERVATION_STATUS_MAP = {
  pending: 'Menunggu',
  confirmed: 'Terkonfirmasi',
  checked_in: 'Check-In',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
}

const QUEUE_STATUS_MAP = {
  waiting: 'Menunggu',
  calling: 'Sedang Dipanggil',
  examining: 'Sedang Diperiksa',
  completed: 'Selesai',
  skipped: 'Dilewati',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
}

export function adaptReservationFromApi(apiRes) {
  const rawStatus = String(apiRes?.status || '').trim()
  const rawQueueStatus = String(apiRes?.queue_status || '').trim()

  return {
    id: String(apiRes.id),
    scheduleId: apiRes.schedule_id != null ? String(apiRes.schedule_id) : null,
    bookingCode: apiRes.booking_code || '-',
    queueNumber: apiRes.queue_number || '-',
    patientName: apiRes.patient_name || '-',
    mrn: apiRes.mrn || '-',
    phone: apiRes.phone || '-',
    doctorId: apiRes.doctor_id != null ? String(apiRes.doctor_id) : null,
    doctorName: apiRes.doctor_name || '-',
    serviceId: apiRes.clinic_id != null ? String(apiRes.clinic_id) : null,
    clinicId: apiRes.clinic_id != null ? String(apiRes.clinic_id) : null,
    clinicName: apiRes.clinic_name || '-',
    room: apiRes.room || '-',
    date: apiRes.date || '',
    sessionName: apiRes.session_name || 'Sesi Pagi',
    timeSlot: apiRes.time_slot || '-',
    status: RESERVATION_STATUS_MAP[rawStatus.toLowerCase()] || rawStatus || 'Menunggu',
    queueStatus: QUEUE_STATUS_MAP[rawQueueStatus.toLowerCase()] || rawQueueStatus || '',
    fee: Number(apiRes.fee ?? 0),
    paymentType: apiRes.payment_type || '-',
    staffNote: apiRes.staff_note || '',
  }
}

function buildReservationQuery(params = {}) {
  const query = {}
  if (params.search?.trim()) {
    query.search = params.search.trim()
  }
  if (params.status && params.status !== 'ALL') {
    query.status = params.status
  }
  if (params.date) {
    query.date = params.date
  }
  return buildQueryString(query)
}

export const reservationService = {
  async getAll(params = {}) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/reservations${buildReservationQuery(params)}`)
      const items = unwrapData(response)
      return (Array.isArray(items) ? items : []).map(adaptReservationFromApi)
    }
    await simulateDelay(240)
    return [...mockStore.reservations]
  },

  async updateStatus(id, payload) {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/reservations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: payload.status }),
      })
      return adaptReservationFromApi(unwrapData(response))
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
