<template>
  <div class="chat-page">
    <div class="chat-sidebar">
      <div class="sidebar-header">
        <input
          class="search-input"
          v-model="searchQuery"
          placeholder="Search user..."
          @input="handleSearch"
        />
      </div>

      <div class="sidebar-body">
        <div v-if="conversations.length === 0 && searchResults.length === 0" class="empty">
          Empty list
        </div>

        <div class="section-title" v-if="conversations.length">Conversations</div>

        <div
          v-for="conv in conversations"
          :key="conv.id"
          class="conversation"
          :class="{ active: activeChat?.id === conv.id }"
          @click="openChat(conv)"
        >
          <div class="row">
            <strong class="name">{{ conv.participant.username }}</strong>
          </div>
          <p class="preview">{{ conv.lastMessage }}</p>
        </div>

        <div class="section-title" v-if="searchResults.length">Search results</div>

        <div
          v-for="user in searchResults"
          :key="user.id"
          class="search-result"
          @click="startChat(user)"
        >
          <span class="name">{{ user.username }}</span>
          <span class="hint">Start chat</span>
        </div>
      </div>
    </div>

    <div class="chat-content" v-if="activeChat">
      <div class="chat-header">
        <h3 class="chat-title">{{ activeChat.participant.username }}</h3>
      </div>

      <div class="messages">
        <div
          v-for="msg in messages"
          :key="msg.id ?? msg.createdAt ?? msg.text"
          :class="['message', { mine: msg.isMine }]"
        >
          <span>
            {{ msg.text }}
          </span>
          <span>
            {{ timezoneNormalizer(msg.createdAt) }}
          </span>
        </div>
      </div>

      <div class="com">
        <div class="composer">
          <input class="composer-input" v-model="newMessage" placeholder="Type message..." />
        </div>

        <button @click="sendMessage" :disabled="!isConnected || !newMessage.trim()">Send</button>
      </div>
    </div>

    <div class="chat-content empty-right" v-else>
      <div class="empty-chat">Select a conversation</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import chat_repository from '@/service/repository/chat_repository'
import { useCounterStore } from '@/stores/counter'

type WsMessage = {
  id: number
  senderId: number
  text: string
  createdAt?: string
  isMine?: boolean
}

const searchQuery = ref('')
const searchResults = ref<any[]>([])
const conversations = ref<any[]>([])
const activeChat = ref<any>(null)
const messages = ref<WsMessage[]>([])
const newMessage = ref('')
const isConnected = ref(false)

let socket: WebSocket | null = null
let activeChatIdForSocket: number | null = null

onMounted(async () => {
  try {
    conversations.value = (await chat_repository.getConversations()) || []
  } catch (e) {
    console.error('Failed to load conversations', e)
    conversations.value = []
  }
})

onBeforeUnmount(() => {
  closeSocket()
})

function getCurrentUserId(): number {
  const store = useCounterStore()
  const token = store.accessToken || localStorage.getItem('access_token') || ''
  if (!token) return 0

  try {
    const payloadPart = token.split('.')[1]
    if (!payloadPart) return 0

    // safer base64url decode
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const json = atob(padded)

    const payload = JSON.parse(json) as { sub?: number }
    return Number(payload.sub) || 0
  } catch {
    return 0
  }
}

async function handleSearch() {
  const q = searchQuery.value.trim()
  if (!q) {
    searchResults.value = []
    return
  }

  try {
    searchResults.value = (await chat_repository.searchUsers(q)) || []
  } catch (e) {
    console.error('Search failed', e)
    searchResults.value = []
  }
}

async function openChat(conv: any) {
  activeChat.value = conv
  messages.value = []
  closeSocket()

  try {
    const meId = getCurrentUserId()
    const history = await chat_repository.getMessages(conv.id)

    messages.value = (history || []).map((msg: any) => ({
      id: msg.id,
      senderId: msg.senderId,
      text: msg.text,
      createdAt: msg.createdAt,
      isMine: msg.senderId === meId,
    }))

    connectSocket(conv.id)
  } catch (e) {
    console.error('Open chat failed', e)
  }
}

async function startChat(user: any) {
  try {
    const conv = await chat_repository.startConversation(user.id)
    searchResults.value = []
    searchQuery.value = ''

    await openChat({
      id: conv.id,
      participant: user,
      lastMessage: conv.lastMessage ?? '',
    })
  } catch (e) {
    console.error('Start chat failed', e)
  }
}

function getWsBaseUrl(): string {
  const envBase = (import.meta as any)?.env?.VITE_WS_BASE_URL as string | undefined
  if (envBase) return envBase.replace(/\/$/, '')

  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
  return `${protocol}://${window.location.host}`
}

function connectSocket(chatId: number) {
  const store = useCounterStore()
  const token = store.accessToken || localStorage.getItem('access_token') || ''
  if (!token) {
    console.log('No token for websocket')
    return
  }

  const url = `${getWsBaseUrl()}/chat?chatId=${chatId}&token=${encodeURIComponent(token)}`
  const ws = new WebSocket(url)

  socket = ws
  activeChatIdForSocket = chatId
  isConnected.value = false

  ws.onopen = () => {
    // ignore stale socket callbacks
    if (socket !== ws) return
    isConnected.value = true
    console.log('WS connected', chatId)
  }

  ws.onclose = (e) => {
    if (socket !== ws) return
    isConnected.value = false
    console.log('WS close', e.code, e.reason)
  }

  ws.onerror = (e) => {
    if (socket !== ws) return
    isConnected.value = false
    console.log('WS error', e)
  }

  ws.onmessage = (event) => {
    if (socket !== ws) return

    let data: any
    try {
      data = JSON.parse(event.data)
    } catch {
      return
    }

    if (data?.type === 'connected') return

    if (data?.type === 'error') {
      console.log('WS server error:', data.message)
      return
    }

    if (!data?.id || typeof data?.text !== 'string') return

    // extra safety: ignore messages for another chat (if backend sends chatId)
    if (data.chatId && data.chatId !== activeChatIdForSocket) return

    const meId = getCurrentUserId()

    // de-dup (important if reconnect/history overlap)
    const exists = messages.value.some((m) => m.id === data.id)
    if (exists) return

    messages.value.push({
      id: data.id,
      senderId: data.senderId,
      text: data.text,
      createdAt: data.createdAt,
      isMine: data.senderId === meId,
    })

    // update preview in sidebar
    const idx = conversations.value.findIndex((c) => c.id === activeChatIdForSocket)
    if (idx !== -1) {
      conversations.value[idx] = {
        ...conversations.value[idx],
        lastMessage: data.text,
      }
    }
  }
}

function closeSocket() {
  if (!socket) {
    isConnected.value = false
    activeChatIdForSocket = null
    return
  }

  const ws = socket
  socket = null
  isConnected.value = false
  activeChatIdForSocket = null

  // detach handlers to avoid stale updates
  ws.onopen = null
  ws.onmessage = null
  ws.onerror = null
  ws.onclose = null

  if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
    ws.close()
  }
}

function sendMessage() {
  const text = newMessage.value.trim()
  if (!text) return

  if (!socket || socket.readyState !== WebSocket.OPEN) {
    console.log('socket not ready', socket?.readyState)
    return
  }

  socket.send(JSON.stringify({ text }))
  newMessage.value = ''
}

function timezoneNormalizer(time: string | undefined) {
  if (!time) return ''
  const d = new Date(time)
  if (Number.isNaN(d.getTime())) return ''
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}
</script>

<style>
.chat-page {
  height: 88vh;
  width: min(1200px, 100%);
  margin: 0 auto;
  padding: 18px;
  margin-top: 18px;
  display: flex;
  gap: 0;

  border-radius: 18px;
  background:
    radial-gradient(1100px 520px at 18% 12%, rgba(59, 130, 246, 0.16), transparent 60%),
    radial-gradient(900px 420px at 90% 82%, rgba(124, 58, 237, 0.12), transparent 55%),
    linear-gradient(135deg, #0b1220 0%, #090a0f 100%);

  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
  overflow: hidden;
}

.chat-sidebar {
  width: 340px;
  min-width: 280px;
  display: flex;
  flex-direction: column;

  border-right: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(17, 24, 39, 0.55);
  backdrop-filter: blur(10px);
}

.sidebar-header {
  padding: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.search-input {
  width: 90%;
  height: 42px;
  padding: 0 12px;
  border-radius: 12px;

  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(2, 6, 23, 0.55);
  color: rgba(255, 255, 255, 0.92);
  outline: none;

  transition:
    border-color 120ms ease,
    box-shadow 120ms ease,
    background 120ms ease;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

.search-input:focus {
  border-color: rgba(59, 130, 246, 0.65);
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.18);
  background: rgba(2, 6, 23, 0.7);
}

.sidebar-body {
  padding: 10px;
  overflow-y: auto;
}

.section-title {
  margin: 10px 6px 8px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.3px;
  color: rgba(255, 255, 255, 0.55);
  text-transform: uppercase;
}

.conversation,
.search-result {
  width: 90%;
  padding: 10px 10px;
  border-radius: 14px;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.04);
  transition:
    background 140ms ease,
    border-color 140ms ease,
    transform 90ms ease;
  margin-bottom: 8px;
}

.conversation:hover,
.search-result:hover {
  background: rgba(255, 255, 255, 0.07);
  border-color: rgba(255, 255, 255, 0.1);
}

.conversation:active,
.search-result:active {
  transform: translateY(1px);
}

.conversation.active {
  background: rgba(59, 130, 246, 0.14);
  border-color: rgba(59, 130, 246, 0.35);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.name {
  color: rgba(255, 255, 255, 0.92);
  font-weight: 800;
  font-size: 14px;
}

.preview {
  margin: 6px 0 0;
  color: rgba(255, 255, 255, 0.6);
  font-size: 12.5px;
  line-height: 1.35;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-result {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.hint {
  font-size: 12px;
  color: rgba(59, 130, 246, 0.9);
  font-weight: 800;
}

.empty {
  margin: 14px 6px;
  padding: 10px 12px;
  border-radius: 14px;
  color: rgba(255, 255, 255, 0.65);
  background: rgba(255, 255, 255, 0.05);
  border: 1px dashed rgba(255, 255, 255, 0.14);
}

.chat-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(2, 6, 23, 0.25);
}

.chat-header {
  padding: 14px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(17, 24, 39, 0.35);
  backdrop-filter: blur(10px);
}

.chat-title {
  margin: 0;
  font-size: 16px;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.92);
}

.messages {
  flex: 1;
  padding: 14px 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.message {
  width: fit-content;
  align-self: flex-start;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.35;
  font-size: 13.5px;
  position: relative;
  display: flex;
  flex-direction: column;
}

.message span:nth-child(1) {
  font-size: 20px;
  width: auto;
}

.message span:nth-child(2) {
  position: relative;
  display: flex;
  justify-content: end;
  bottom: 0px;
  right: 0px;
  padding-top: 5px;
}

.message.mine {
  align-self: flex-end;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.95), rgba(124, 58, 237, 0.9));
  border-color: rgba(255, 255, 255, 0.12);
}

.composer {
  padding: 12px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(17, 24, 39, 0.35);
  backdrop-filter: blur(10px);
}

.com {
  position: relative;
  display: flex;
  flex-direction: column;
}

.composer-input {
  width: 90%;
  height: 44px;
  padding: 0 12px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(2, 6, 23, 0.55);
  color: rgba(255, 255, 255, 0.92);
  outline: none;
  transition:
    border-color 120ms ease,
    box-shadow 120ms ease,
    background 120ms ease;
}

.composer-input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

.composer-input:focus {
  border-color: rgba(59, 130, 246, 0.65);
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.18);
  background: rgba(2, 6, 23, 0.7);
}

.empty-right {
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-chat {
  padding: 12px 14px;
  border-radius: 14px;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.06);
  border: 1px dashed rgba(255, 255, 255, 0.14);
}

@media (max-width: 860px) {
  .chat-page {
    height: auto;
    min-height: 88vh;
    flex-direction: column;
  }

  .chat-sidebar {
    width: 90%;
    border-right: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
}
</style>
