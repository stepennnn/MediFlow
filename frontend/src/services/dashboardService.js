import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

export const dashboardService = {
  async getOverview() {
    if (!USE_MOCK) {
      return httpRequest('/staff/dashboard')
    }

    await simulateDelay(260)
    const activeServices = mockStore.services.filter((item) => item.status === 'Aktif')
    const todaySchedules = mockStore.schedules.filter((item) => item.date === '2026-12-06')
    const totalPatientsCount = mockStore.patients.length
    const activePatientsCount = mockStore.patients.filter((item) => item.status === 'Aktif').length
    const activeDoctorsCount = mockStore.doctors.filter((item) => item.status === 'Aktif').length
    const totalDoctorsCount = mockStore.doctors.length
    const todayReservationsCount = mockStore.reservations.filter((item) => item.date === '2026-12-06').length
    const waitingQueueCount = mockStore.queue.filter((item) => item.status === 'Menunggu').length

    const callingItem = mockStore.queue.find((item) => item.status === 'Sedang Dipanggil') || null
    const nextItem = mockStore.queue.find((item) => item.status === 'Menunggu') || null
    const completedCount = mockStore.queue.filter((item) => item.status === 'Selesai').length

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
