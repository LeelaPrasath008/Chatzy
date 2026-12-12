
import { useEffect, useRef, useState } from 'react'

import Sidebar from './components/layout/Sidebar'
import ChatList from './components/chat/ChatList'
import ChatWindow from './components/chat/ChatWindow'

import Login from './components/auth/Login'
import Register from './components/auth/Register'

import {
  registerUser,
  loginUser,
  getMyProfile,
  getUsers,
  createConversation,
  getConversationMessages,
  sendConversationMessage,
  deleteConversationMessage,
} from './services/api'

import './App.css'
import { createSocketConnection } from './services/socket'

// Convert a database message into the format ChatWindow displays
function formatMessage(message, currentUser) {
  const senderId = message.sender?._id || message.sender
  const currentUserId = currentUser?._id || currentUser?.id

  return {
    id: message._id,
    text: message.text,
    sender: String(senderId) === String(currentUserId)
      ? 'You'
      : message.sender?.username || 'User',
    time: new Date(message.createdAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    status: 'sent',
  }
}

function App() {
  // Authentication
  const [authMode, setAuthMode] = useState('login')
  const [currentUser, setCurrentUser] = useState(null)
  const [token, setToken] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [requestLoading, setRequestLoading] = useState(false)
  const [authError, setAuthError] = useState('')

  // Users
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState('')

  // Active conversation and messages
  const [selectedChat, setSelectedChat] = useState(null)
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState('')
  const [sending, setSending] = useState(false)

  // Prevent an older conversation request from replacing a newer selection
  const selectionRequest = useRef(0)
  const socketRef = useRef(null)
  const joinedConversationRef = useRef(null)
  const [showMobileChat, setShowMobileChat] = useState(false)
  // Restore login session
  useEffect(() => {
    async function restoreSession() {
      const savedToken = localStorage.getItem('chatzy_token')

      if (!savedToken) {
        setAuthLoading(false)
        return
      }

      try {
        const data = await getMyProfile(savedToken)
        setToken(savedToken)
        setCurrentUser(data.user)
      } catch (error) {
        localStorage.removeItem('chatzy_token')
      } finally {
        setAuthLoading(false)
      }
    }

    restoreSession()
  }, [])

  // Load registered users after login
  useEffect(() => {
    if (!token) {
      setUsers([])
      return
    }

    async function loadUsers() {
      try {
        setUsersLoading(true)
        setUsersError('')

        const data = await getUsers(token)

        const formattedUsers = data.users.map((user) => ({
          id: user._id,
          name: user.username,
          email: user.email,
          avatar: user.username.charAt(0).toUpperCase(),
          lastMessage: 'Start a conversation',
          time: '',
          unreadCount: 0,
        }))

        setUsers(formattedUsers)
      } catch (error) {
        setUsersError(error.message)
      } finally {
        setUsersLoading(false)
      }
    }

    loadUsers()
  }, [token])


  // Connect to Socket.IO whenever the user is authenticated.
  useEffect(() => {
    if (!token) return

    const socket = createSocketConnection(token)
    socketRef.current = socket

    socket.on('connect', () => {
      console.log('Chatzy real-time connection established:', socket.id)

      // Rejoin the previous conversation after reconnection.
      if (joinedConversationRef.current) {
        socket.emit(
          'conversation:join',
          joinedConversationRef.current
        )
      }
    })

    socket.on('connect_error', (error) => {
      console.error('Socket connection failed:', error.message)
    })

    // Receive messages from other connected users.
    socket.on('message:new', (newMessage) => {
      setMessages((previousMessages) => {
        const alreadyExists = previousMessages.some(
          (message) => message.id === newMessage._id
        )

        if (alreadyExists) return previousMessages

        return [
          ...previousMessages,
          formatMessage(newMessage, currentUser),
        ]
      })

    // Remove deleted messages from the active conversation.
    socket.on('message:deleted', ({ conversationId, messageId }) => {
      if (conversationId !== activeConversation?._id) return

      setMessages((previousMessages) =>
        previousMessages.filter(
          (message) => message.id !== messageId
        )
      )
    })
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
      joinedConversationRef.current = null
    }
  }, [token, currentUser])

  // Join the selected conversation and leave the previous one.
  useEffect(() => {
    const socket = socketRef.current
    const conversationId = activeConversation?._id

    if (!socket || !conversationId) return

    const previousConversationId = joinedConversationRef.current

    if (previousConversationId && previousConversationId !== conversationId) {
      socket.emit('conversation:leave', previousConversationId)
    }

    socket.emit('conversation:join', conversationId)
    joinedConversationRef.current = conversationId

    return () => {
      socket.emit('conversation:leave', conversationId)

      if (joinedConversationRef.current === conversationId) {
        joinedConversationRef.current = null
      }
    }
  }, [activeConversation?._id])


  // Register
  async function handleRegister(userData) {
    try {
      setRequestLoading(true)
      setAuthError('')

      await registerUser(userData)
      setAuthMode('login')
    } catch (error) {
      setAuthError(error.message)
    } finally {
      setRequestLoading(false)
    }
  }

  // Login
  async function handleLogin(credentials) {
    try {
      setRequestLoading(true)
      setAuthError('')

      const data = await loginUser(credentials)

      localStorage.setItem('chatzy_token', data.token)
      setToken(data.token)
      setCurrentUser(data.user)
    } catch (error) {
      setAuthError(error.message)
    } finally {
      setRequestLoading(false)
    }
  }

  // Logout
  function handleLogout() {
    selectionRequest.current += 1
    localStorage.removeItem('chatzy_token')

    setToken(null)
    setCurrentUser(null)
    setSelectedChat(null)
    setActiveConversation(null)
    setMessages([])
    setUsers([])
    setAuthMode('login')
    setAuthError('')
    setMessagesError('')
    setShowMobileChat(false)
  }

  // Open an existing conversation or create a new one
  async function handleSelectChat(chat) {
    const requestNumber = ++selectionRequest.current

    setSelectedChat(chat)
    setShowMobileChat(true)
    setActiveConversation(null)
    setMessages([])
    setMessagesError('')
    setMessagesLoading(true)

    try {
      const conversationData = await createConversation(token, chat.id)
      const conversation = conversationData.conversation

      // Ignore the response if another user was selected meanwhile
      if (requestNumber !== selectionRequest.current) return

      setActiveConversation(conversation)

      const messageData = await getConversationMessages(
        token,
        conversation._id
      )

      if (requestNumber !== selectionRequest.current) return

      setMessages(
        messageData.messages.map((message) =>
          formatMessage(message, currentUser)
        )
      )
    } catch (error) {
      if (requestNumber === selectionRequest.current) {
        setMessagesError(error.message)
      }
    } finally {
      if (requestNumber === selectionRequest.current) {
        setMessagesLoading(false)
      }
    }
  }

  // Save a message in MongoDB
  async function handleSendMessage(text) {
    if (!activeConversation || sending) return

    try {
      setSending(true)
      setMessagesError('')

      const data = await sendConversationMessage(
        token,
        activeConversation._id,
        text
      )

      const formattedMessage = formatMessage(data.message, currentUser)

      setMessages((previousMessages) => {
        const alreadyExists = previousMessages.some(
          (message) => message.id === formattedMessage.id
        )

        if (alreadyExists) return previousMessages

        return [...previousMessages, formattedMessage]
      })
    } catch (error) {
      setMessagesError(error.message)
    } finally {
      setSending(false)
    }
  }

  // Delete one of my messages for everyone.
  async function handleDeleteMessage(messageId) {
    if (!activeConversation) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this message for everyone?'
    )

    if (!confirmed) return

    try {
      setMessagesError('')

      await deleteConversationMessage(
        token,
        activeConversation._id,
        messageId
      )

      // Update the sender's screen immediately.
      setMessages((previousMessages) =>
        previousMessages.filter(
          (message) => message.id !== messageId
        )
      )
    } catch (error) {
      setMessagesError(error.message)
    }
  }
  // Restore-session loading screen
  if (authLoading) {
    return (
      <div className="auth-loading">
        Checking your Chatzy session...
      </div>
    )
  }

  // Login and registration
  if (!token || !currentUser) {
    if (authMode === 'register') {
      return (
        <Register
          onRegister={handleRegister}
          onSwitchToLogin={() => {
            setAuthMode('login')
            setAuthError('')
          }}
          loading={requestLoading}
          error={authError}
        />
      )
    }

    return (
      <Login
        onLogin={handleLogin}
        onSwitchToRegister={() => {
          setAuthMode('register')
          setAuthError('')
        }}
        loading={requestLoading}
        error={authError}
      />
    )
  }

  // Main Chatzy application
  return (
    <div className={`app-container ${showMobileChat ? 'mobile-chat-open' : ''}`}>
      <Sidebar
        user={currentUser}
        onLogout={handleLogout}
      />

      <ChatList
        chats={users}
        selectedChat={selectedChat}
        onSelectChat={handleSelectChat}
        loading={usersLoading}
        error={usersError}
      />

      <ChatWindow
        selectedChat={selectedChat}
        messages={messages}
        onSendMessage={handleSendMessage}
        onDeleteMessage={handleDeleteMessage}
        loading={messagesLoading}
        error={messagesError}
        sending={sending}
        onBack={() => setShowMobileChat(false)}
      />
    </div>
  )
}

export default App
