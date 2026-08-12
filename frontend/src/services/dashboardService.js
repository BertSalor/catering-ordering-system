import api from './api'

const dashboardService = {
  async getStats() {
    const { data } = await api.get('admin/dashboard-stats/')
    return data.data
  },
  async listCustomers(params = {}) {
    const { data } = await api.get('auth/admin/customers/', { params })
    return data
  },
}

export default dashboardService
