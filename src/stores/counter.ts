import { defineStore } from 'pinia'

export const useCounterStore = defineStore('auth', {
  state: () => ({
    accessToken: localStorage.getItem('access_token') || '',
    refreshToken: localStorage.getItem('refresh_token') || '',
  }),

  actions: {
    saveTokens(access: string, refresh: string) {
      this.accessToken = access
      this.refreshToken = refresh

      localStorage.setItem('access_token', access)
      localStorage.setItem('refresh_token', refresh)
    },

    clearTokens() {
      this.accessToken = ''
      this.refreshToken = ''

      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
    },
  },
})