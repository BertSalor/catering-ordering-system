import api from './api'

const authService = {
  async register(payload) {
    const { data } = await api.post('auth/register/', payload)
    return data
  },

  async login(username, password) {
    const { data } = await api.post('auth/login/', { username, password })
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data.user
  },

  logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
  },

  getCurrentUser() {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  },

  async fetchProfile() {
    const { data } = await api.get('auth/profile/')
    return data
  },

  async updateProfile(payload) {
    const { data } = await api.patch('auth/profile/', payload)
    localStorage.setItem('user', JSON.stringify(data.data))
    return data.data
  },

  async changePassword(payload) {
    const { data } = await api.post('auth/change-password/', payload)
    return data
  },
}

export default authService
