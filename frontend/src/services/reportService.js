import {
  USE_MOCK,
  buildQueryString,
  httpRequest,
  mockStore,
  simulateDelay,
  unwrapData,
} from './apiClient'

export function adaptReportFromApi(response) {
  const apiData = unwrapData(response) || {}
  const summary = apiData.summary || {}

  return {
    label: apiData.label || '-',
    summary: {
      totalReservations: Number(summary.total_reservations ?? 0),
      completedReservations: Number(summary.completed_reservations ?? 0),
      activeReservations: Number(summary.active_reservations ?? 0),
      canceledReservations: Number(summary.canceled_reservations ?? 0),
      skippedReservations: Number(summary.skipped_reservations ?? 0),
      attendanceRate: Number(summary.attendance_rate ?? 0),
      cancellationRate: Number(summary.cancellation_rate ?? 0),
      avgWaitMinutes: summary.avg_wait_minutes ?? '—',
    },
    dailyTrend: (Array.isArray(apiData.daily_trend) ? apiData.daily_trend : []).map((point) => ({
      label: point.label || '-',
      reservations: Number(point.reservations ?? 0),
      attended: Number(point.attended ?? 0),
    })),
    topClinics: (Array.isArray(apiData.top_clinics) ? apiData.top_clinics : []).map((clinic) => ({
      name: clinic.name || '-',
      visits: Number(clinic.visits ?? 0),
      percentage: Number(clinic.percentage ?? 0),
    })),
    clinicQueueStats: (Array.isArray(apiData.clinic_queue_stats)
      ? apiData.clinic_queue_stats
      : []
    ).map((row) => ({
      clinic: row.clinic || '-',
      total: Number(row.total ?? 0),
      completed: Number(row.completed ?? 0),
      canceled: Number(row.canceled ?? 0),
      skipped: Number(row.skipped ?? 0),
      skippedOrCanceled: Number(row.skipped_or_canceled ?? 0),
      avgWait: row.avg_wait || '—',
      quotaUsage: Number(row.quota_usage ?? 0),
    })),
  }
}

export const reportService = {
  async getReport(period = '7d') {
    if (!USE_MOCK) {
      const response = await httpRequest(`/staff/reports${buildQueryString({ period })}`)
      return adaptReportFromApi(response)
    }

    await simulateDelay(280)
    const dataset = mockStore.reports[period] || mockStore.reports['7d']
    if (!dataset) {
      throw new Error('Data laporan untuk periode tersebut tidak tersedia.')
    }
    return JSON.parse(JSON.stringify(dataset))
  },
}
