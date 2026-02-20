import { useCounterStore } from '@/stores/counter'
import api from '../api/auth_api'

async function login(username: string, password: string) {
  const response = await api.post('/auth/login', {
    username,
    password,
  })

  const access = response.data?.access_token
  const refresh = response.data?.refresh_token

  if (!access || !refresh) {
    throw new Error('Tokens not received')
  }

  const store = useCounterStore()
  store.saveTokens(access, refresh)

  return access
}

async function register(username: string, password: string) {
  const response = await api.post('/auth/register', {
    username,
    password,
  })

  const access = response.data?.access_token
  const refresh = response.data?.refresh_token

  if (!access || !refresh) {
    throw new Error('Tokens not received')
  }

  const store = useCounterStore()
  store.saveTokens(access, refresh)

  return access
}

async function changePassword(oldPassword: string, newPassword: string) {
  const response = await api.post('/change/password', {
    oldPassword,
    newPassword,
  })

  return response.data
}
  
async function changeUsername(newUsername: string) {
  const response = await api.post('/change/username', {
    newUsername,
  })

  return response.data
}

function logout() {
  const store = useCounterStore()

  store.clearTokens()
}

export default {
  login,
  register,
  changePassword,
  changeUsername,
  logout,
}