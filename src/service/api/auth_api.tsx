import axios from 'axios'
import { useCounterStore } from '@/stores/counter'

const api = axios.create({
  baseURL: '/api',
})

api.interceptors.request.use((config) => {
  const store = useCounterStore()

  if (store.accessToken) {
    config.headers.Authorization = `Bearer ${store.accessToken}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const store = useCounterStore()
    const originalRequest = error.config

    if (originalRequest.url?.includes('/auth/refresh')) {
      store.clearTokens()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && !originalRequest._retry && store.refreshToken) {
      originalRequest._retry = true

      try {
        const refreshResponse = await api.post('/auth/refresh', {
          refresh_token: store.refreshToken,
        })

        store.saveTokens(refreshResponse.data.access_token, refreshResponse.data.refresh_token)

        originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.access_token}`

        return api(originalRequest)
      } catch {
        store.clearTokens()
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  },
)

export default api
