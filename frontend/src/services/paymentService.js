import api from './api'

const paymentService = {
  async list(params = {}) {
    const { data } = await api.get('payments/', { params })
    return data
  },
  async upload(formData) {
    const { data } = await api.post('payments/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    return data.data
  },
  async verify(id, status, admin_note = '') {
    const { data } = await api.patch(`payments/${id}/verify/`, { status, admin_note })
    return data.data
  },
}

export default paymentService
