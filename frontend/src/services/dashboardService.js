
import {
  USE_MOCK,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

const DASHBOARD_RESERVATION_STATUS_MAP = {
  pending: 'Menunggu',
  confirmed: 'Terkonfirmasi',
  checked_in: 'Check-In',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
}

function adaptDashboardFromApi(response) {
  const apiData = unwrapData(response) || {}
  const metrics = apiData.metrics || {}
  const queue = apiData.queue_summary || {}

  return {
    metrics: {
      totalPatients: Number(metrics.total_patients ?? 0),
      activePatients: Number(metrics.active_patients ?? 0),
      activeDoctors: Number(metrics.active_doctors ?? 0),
      totalDoctors: Number(metrics.total_doctors ?? 0),
      todayReservations: Number(metrics.today_reservations ?? 0),
      waitingQueue: Number(metrics.waiting_queue ?? 0),
      activeClinicsCount: Number(metrics.active_clinics_count ?? 0),
      totalClinicsCount: Number(metrics.total_clinics_count ?? 0),
    },

    weeklyVisits: (apiData.weekly_visits || []).map((item) => ({
      date: item.date,
      day: item.day,
      visits: Number(item.visits ?? 0),
      completed: Number(item.completed ?? 0),
    })),

    todaySchedules: (apiData.today_schedules || []).map((item) => ({
      id: String(item.id),
      doctorName: item.doctor?.name || '-',
      clinicName: item.clinic?.name || '-',
      startTime: item.start_time || '-',
      endTime: item.end_time || '-',
      quota: Number(item.quota ?? 0),
      filled: Number(item.filled ?? 0),
      status: item.status || '',
    })),

    queueSummary: {
      calling: queue.calling
        ? {
            queueNumber: queue.calling.queue_number,
            clinicName: queue.calling.clinic_name || '-',
            room: queue.calling.room || '-',
          }
        : null,

      next: queue.next
        ? {
            queueNumber: queue.next.queue_number,
            clinicName: queue.next.clinic_name || '-',
            patientName: queue.next.patient_name || '-',
          }
        : null,

      completedCount: Number(queue.completed_count ?? 0),
      waitingCount: Number(queue.waiting_count ?? 0),
    },

    recentReservations: (apiData.recent_reservations || []).map((item) => {
      const rawStatus = String(item.status || '').trim()
      return {
        id: String(item.id),
        bookingCode: item.booking_code || '-',
        patientName: item.patient_name || '-',
        clinicName: item.clinic_name || '-',
        appointmentDate: item.appointment_date || '',
        status: DASHBOARD_RESERVATION_STATUS_MAP[rawStatus.toLowerCase()] || rawStatus || '-',
      }
    }),
  }
}

export const dashboardService = {
  async getOverview() {
    if (!USE_MOCK) {
      const response = await httpRequest('/staff/dashboard')
      return adaptDashboardFromApi(response)
    }

    await simulateDelay(260)

    const activeServices = mockStore.services.filter(
      (item) => item.status === 'Aktif'
    )
    const todaySchedules = mockStore.schedules.filter(
      (item) => item.date === '2026-12-06'
    )
    const totalPatientsCount = mockStore.patients.length
    const activePatientsCount = mockStore.patients.filter(
      (item) => item.status === 'Aktif'
    ).length
    const activeDoctorsCount = mockStore.doctors.filter(
      (item) => item.status === 'Aktif'
    ).length
    const totalDoctorsCount = mockStore.doctors.length
    const todayReservationsCount = mockStore.reservations.filter(
      (item) => item.date === '2026-12-06'
    ).length
    const waitingQueueCount = mockStore.queue.filter(
      (item) => item.status === 'Menunggu'
    ).length

    const callingItem =
      mockStore.queue.find((item) => item.status === 'Sedang Dipanggil') || null
    const nextItem =
      mockStore.queue.find((item) => item.status === 'Menunggu') || null
    const completedCount = mockStore.queue.filter(
      (item) => item.status === 'Selesai'
    ).length

    return {
      metrics: {
        totalPatients: totalPatientsCount,
        activePatients: activePatientsCount,
        activeDoctors: activeDoctorsCount,
        totalDoctors: totalDoctorsCount,
        todayReservations: todayReservationsCount,
        waitingQueue: waitingQueueCount,
        activeClinicsCount: activeServices.length,
        totalClinicsCount: mockStore.services.length,
      },
      weeklyVisits: mockStore.weeklyVisits,
      todaySchedules,
      queueSummary: {
        calling: callingItem,
        next: nextItem,
        completedCount,
        waitingCount: waitingQueueCount,
      },
      recentReservations: mockStore.reservations.slice(0, 5),
    }
  },
}
