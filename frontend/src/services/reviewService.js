import api from './api'

const reviewService = {
  async list(params = {}) {
    const { data } = await api.get('reviews/', { params })
    return data
  },
  async create(payload) {
    const { data } = await api.post('reviews/', payload)
    return data.data
  },
  async remove(id) {
    await api.delete(`reviews/${id}/`)
  },
}

export default reviewService
