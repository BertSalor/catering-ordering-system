import api from './api'

const packageService = {
  async list(params = {}) {
    const { data } = await api.get('packages/', { params })
    return data
  },
  async get(id) {
    const { data } = await api.get(`packages/${id}/`)
    return data
  },
  async create(formData) {
    const { data } = await api.post('packages/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    return data
  },
  async update(id, formData) {
    const { data } = await api.patch(`packages/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    return data
  },
  async remove(id) {
    await api.delete(`packages/${id}/`)
  },

  async listCategories() {
    const { data } = await api.get('categories/')
    return data
  },
  async createCategory(payload) {
    const { data } = await api.post('categories/', payload)
    return data
  },
  async updateCategory(id, payload) {
    const { data } = await api.patch(`categories/${id}/`, payload)
    return data
  },
  async removeCategory(id) {
    await api.delete(`categories/${id}/`)
  },

  async listMenuItems(params = {}) {
    const { data } = await api.get('menu-items/', { params })
    return data
  },
  async createMenuItem(formData) {
    const { data } = await api.post('menu-items/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    return data
  },
  async updateMenuItem(id, formData) {
    const { data } = await api.patch(`menu-items/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    return data
  },
  async removeMenuItem(id) {
    await api.delete(`menu-items/${id}/`)
  },
}

export default packageService
