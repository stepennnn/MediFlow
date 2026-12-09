import { USE_MOCK, httpRequest, mockStore, simulateDelay } from './apiClient'

export const reportService = {
  async getReport(period = '7d') {
    if (!USE_MOCK) {
      return httpRequest(`/staff/reports?period=${encodeURIComponent(period)}`)
    }

    await simulateDelay(280)
    const dataset = mockStore.reports[period] || mockStore.reports['7d']
    if (!dataset) {
      throw new Error('Data laporan untuk periode tersebut tidak tersedia.')
    }
    return JSON.parse(JSON.stringify(dataset))
  },
}
