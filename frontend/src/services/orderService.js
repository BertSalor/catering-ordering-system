import api from './api'

const orderService = {
  async list(params = {}) {
    const { data } = await api.get('orders/', { params })
    return data
  },
  async get(id) {
    const { data } = await api.get(`orders/${id}/`)
    return data.data
  },
  async create(payload) {
    const { data } = await api.post('orders/', payload)
    return data.data
  },
  async cancel(id) {
    const { data } = await api.patch(`orders/${id}/cancel/`)
    return data.data
  },
  async updateStatus(id, status, note = '') {
    const { data } = await api.patch(`orders/${id}/update_status/`, { status, note })
    return data.data
  },
}

export default orderService
