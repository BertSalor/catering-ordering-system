import api from './api'

const cartService = {
  async get() {
    const { data } = await api.get('cart/')
    return data.data
  },
  async addItem(packageId, quantity = 1) {
    const { data } = await api.post('cart/items/', { package: packageId, quantity })
    return data
  },
  async updateItem(itemId, quantity) {
    const { data } = await api.patch(`cart/items/${itemId}/`, { quantity })
    return data
  },
  async removeItem(itemId) {
    const { data } = await api.delete(`cart/items/${itemId}/`)
    return data
  },
  async clear() {
    const { data } = await api.delete('cart/')
    return data
  },
}

export default cartService
