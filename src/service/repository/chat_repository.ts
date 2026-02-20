import api from "../api/auth_api"

export interface UserDto {
  id: number
  username: string
}

export interface ConversationDto {
  id: number
  participant: UserDto
  lastMessage: string
}

async function searchUsers(query: string) {
  const response = await api.get('/chat/search', {
    params: { q: query },
  })
  return response.data as UserDto[]
}

async function getConversations() {
  const response = await api.get('/chat/conversations')
  return response.data as ConversationDto[]
}

async function getMessages(chatId: number) {
  const response = await api.get(`/chat/${chatId}/messages`)
  return response.data
}

async function startConversation(userId: number) {
  const response = await api.post(`/chat/start/${userId}`)
  return response.data
}
export default { searchUsers, getConversations, getMessages, startConversation }