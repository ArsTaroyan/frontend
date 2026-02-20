<template>
  <div class="settings-page">
    <div class="card">
      <h3>Change Username</h3>
      <input v-model="newUsername" placeholder="New username" />
      <button @click="handleChangeUsername">Save</button>
    </div>

    <div class="card">
      <h3>Change Password</h3>
      <input v-model="oldPassword" type="password" placeholder="Old password" />
      <input v-model="newPassword" type="password" placeholder="New password" />
      <button @click="handleChangePassword">Update</button>
    </div>

    <div class="card">
      <h3>Theme</h3>
      <button v-if="!activeButton" @click="setTheme('light')">Light</button>
      <button v-else @click="setTheme('dark')">Dark</button>
      <button @click="logout">Log out</button>
    </div>

    <p v-if="message" class="success">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
import auth_repository from '@/service/repository/auth_repository'
import { useCounterStore } from '@/stores/counter'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const newUsername = ref('')
const oldPassword = ref('')
const newPassword = ref('')
const message = ref('')

const router = useRouter()
const activeButton = ref(false)

async function handleChangeUsername() {
  try {
    await auth_repository.changeUsername(newUsername.value)
    message.value = 'Username updated'
  } catch (e: any) {
    message.value = e.message || 'Failed'
  }
}

async function handleChangePassword() {
  try {
    await auth_repository.changePassword(oldPassword.value, newPassword.value)
    message.value = 'Password updated'
  } catch (e: any) {
    message.value = e.message || 'Failed'
  }
}

function logout() {
  const counter = useCounterStore()
  counter.clearTokens()
  router.replace('/login')
}

function setTheme(theme: 'light' | 'dark') {
  activeButton.value = theme == 'light' ? true : false
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('theme', theme)
}

onMounted(() => {
  const theme = localStorage.getItem('theme')
  activeButton.value = theme == 'light' ? true : false
})
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 14px;
  justify-content: center;
  padding: 24px;
}

.settings-page h2 {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.2px;
  color: rgba(155, 155, 155, 0.92);
}

.card {
  padding: 16px 16px 14px;
  border-radius: 16px;
  width: 20%;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(15, 23, 42, 0.1);
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);

  display: flex;
  flex-direction: column;
  gap: 10px;
  transition:
    transform 140ms ease,
    box-shadow 160ms ease,
    border-color 160ms ease;
}

.card:hover {
  transform: translateY(-2px);
  border-color: rgba(59, 130, 246, 0.25);
  box-shadow: 0 18px 44pxOPERATOR rgba(0, 0, 0, 0.14);
}

.card h3 {
  margin: 0 0 2px;
  font-size: 15px;
  font-weight: 800;
  color: rgba(15, 23, 42, 0.88);
}

input {
  height: 42px;
  padding: 0 12px;
  border-radius: 12px;
  font-size: 14px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: rgba(2, 6, 23, 0.04);
  color: rgba(15, 23, 42, 0.9);
  outline: none;
  transition:
    border-color 120ms ease,
    box-shadow 120ms ease,
    background 120ms ease;
}

input::placeholder {
  color: rgba(15, 23, 42, 0.45);
}

input:focus {
  background: rgba(2, 6, 23, 0.02);
  border-color: rgba(59, 130, 246, 0.55);
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.18);
}

button {
  height: 42px;
  border: none;
  border-radius: 12px;
  padding: 0 12px;
  cursor: pointer;
  font-weight: 800;
  letter-spacing: 0.2px;
  color: white;

  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 45%, #7c3aed 100%);
  box-shadow: 0 14px 30px rgba(59, 130, 246, 0.2);

  transition:
    transform 90ms ease,
    filter 120ms ease,
    box-shadow 120ms ease;
  margin-top: 2px;
}

button:hover {
  filter: brightness(1.05);
  box-shadow: 0 18px 40px rgba(59, 130, 246, 0.26);
}

button:active {
  transform: translateY(1px);
}

.card:nth-of-type(3) {
  gap: 10px;
}

.card:nth-of-type(3) button {
  background: rgba(15, 23, 42, 0.06);
  color: rgba(15, 23, 42, 0.88);
  border: 1px solid rgba(15, 23, 42, 0.12);
  box-shadow: none;
}

.card:nth-of-type(3) button:hover {
  background: rgba(15, 23, 42, 0.08);
  filter: none;
}

.card:nth-of-type(3) button:last-child {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: rgba(185, 28, 28, 0.95);
}

.card:nth-of-type(3) button:last-child:hover {
  background: rgba(239, 68, 68, 0.14);
}

.success {
  margin: 6px 0 0;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(34, 197, 94, 0.12);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: rgba(240, 240, 240, 0.88);
  font-weight: 700;
  font-size: 13px;
}

:global([data-theme='dark']) .settings-page h2 {
  color: rgba(255, 255, 255, 0.92);
}

:global([data-theme='dark']) .card {
  background: rgba(17, 24, 39, 0.7);
  border-color: rgba(255, 255, 255, 0.1);
}

:global([data-theme='dark']) .card h3 {
  color: rgba(255, 255, 255, 0.88);
}

:global([data-theme='dark']) input {
  background: rgba(2, 6, 23, 0.55);
  border-color: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.92);
}

:global([data-theme='dark']) input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

:global([data-theme='dark']) .card:nth-of-type(3) button {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.86);
}

:global([data-theme='dark']) .success {
  color: rgba(255, 255, 255, 0.9);
}
</style>
