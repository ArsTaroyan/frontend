<template>
  <div class="auth-container">
    <div class="auth-card">
      <h2>{{ isLogin ? 'Login' : 'Register' }}</h2>

      <div class="form-group">
        <label>Username</label>
        <input v-model="username" type="text" placeholder="Enter username" required />
      </div>

      <div class="form-group">
        <label>Password</label>
        <input v-model="password" type="password" placeholder="Enter password" required />
      </div>

      <div v-if="!isLogin" class="form-group">
        <label>Repeat Password</label>
        <input v-model="passwordAgain" type="password" placeholder="Repeat password" required />
      </div>

      <button type="submit" @click="handleSubmit">
        {{ isLogin ? 'Login' : 'Register' }}
      </button>

      <p class="switch-text">
        <span v-if="isLogin">
          {{ isLogin ? 'Dont have an account?' : 'Already have an account?' }}
          <a href="#" @click.prevent="autorizationType">Create account</a>
        </span>
        <span v-else>
          Already have an account?
          <a href="#" @click.prevent="autorizationType">Login</a>
        </span>
      </p>

      <p v-if="error" class="error">{{ error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import auth_repository from '@/service/repository/auth_repository'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const isLogin = ref(false)

const router = useRouter()

const username = ref('')
const password = ref('')
const passwordAgain = ref('')

const error = ref('')

function autorizationType() {
  isLogin.value = !isLogin.value
  username.value = ''
  password.value = ''
  passwordAgain.value = ''
  error.value = ''
}

async function handleSubmit() {
  error.value = ''

  if (!isLogin.value) {
    if (password.value !== passwordAgain.value) {
      error.value = 'Passwords do not match'
      return
    }

    await registerUser()
  } else {
    await loginUser()
  }
}

async function registerUser() {
  if (!username.value.trim() || !password.value.trim()) {
    error.value = 'Username or passwords empty'
    return
  }

  try {
    let token = await auth_repository.register(username.value, password.value)
    if (token) router.replace('/home/products')
  } catch (e) {
    error.value = 'Registration failed'
  }
}

async function loginUser() {
  if (!username.value.trim() || !password.value.trim()) {
    error.value = 'Username or passwords empty'
    return
  }

  try {
    let token = await auth_repository.login(username.value, password.value)
    if (token) router.replace('/home/products')
  } catch (e) {
    error.value = 'Login failed'
  }
}

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme)
  }
})
</script>

<style>
.auth-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.auth-card {
  width: 380px;
  max-width: 100%;
  padding: 28px 26px;
  border-radius: 16px;
  background: rgba(17, 24, 39, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(12px);
  animation: popIn 180ms ease-out;
}

@keyframes popIn {
  from { transform: translateY(6px); opacity: 0.92; }
  to   { transform: translateY(0); opacity: 1; }
}

.auth-card h2 {
  margin: 0 0 18px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.2px;
  color: rgba(255, 255, 255, 0.92);
}

.form-group {
  margin-bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

label {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.75);
}

input {
  height: 42px;
  padding: 0 12px;
  font-size: 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(2, 6, 23, 0.55);
  color: rgba(255, 255, 255, 0.92);
  outline: none;
  transition: border-color 120ms ease, box-shadow 120ms ease, background 120ms ease;
}

input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

input:focus {
  border-color: rgba(59, 130, 246, 0.65);
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.18);
  background: rgba(2, 6, 23, 0.70);
}

button {
  width: 100%;
  height: 44px;
  margin-top: 6px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 700;
  letter-spacing: 0.2px;
  color: white;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 40%, #7c3aed 100%);
  box-shadow: 0 14px 30px rgba(59, 130, 246, 0.22);
  transition: transform 90ms ease, filter 120ms ease, box-shadow 120ms ease;
}

button:hover {
  filter: brightness(1.05);
  box-shadow: 0 18px 40px rgba(59, 130, 246, 0.28);
}

button:active {
  transform: translateY(1px);
}

.switch-text {
  margin-top: 14px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.70);
}

.switch-text a {
  color: rgba(59, 130, 246, 0.95);
  font-weight: 700;
  text-decoration: none;
  transition: opacity 120ms ease;
}

.switch-text a:hover {
  opacity: 0.85;
}

.error {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.28);
  color: rgba(255, 255, 255, 0.92);
  font-size: 13px;
}

@media (max-width: 420px) {
  .auth-card {
    padding: 22px 18px;
    border-radius: 14px;
  }
}
</style>
