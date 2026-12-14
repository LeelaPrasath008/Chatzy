
const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data
}

export function registerUser(userData) {
  return request('/users/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  })
}

export function loginUser(credentials) {
  return request('/users/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export function getMyProfile(token) {
  return request('/users/profile', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function getUsers(token) {
  return request('/users', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function createConversation(token, recipientId) {
  return request('/conversations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ recipientId }),
  })
}

export function getConversationMessages(token, conversationId) {
  return request(`/conversations/${conversationId}/messages`, {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function sendConversationMessage(token, conversationId, text) {
  return request(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text }),
  })
}


export function deleteConversationMessage(token, conversationId, messageId) {
  return request(
    `/conversations/${conversationId}/messages/${messageId}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  )
}

export function markConversationAsRead(token, conversationId) {
  return request(`/conversations/${conversationId}/read`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  })
}