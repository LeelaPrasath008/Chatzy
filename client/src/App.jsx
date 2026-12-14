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
  markConversationAsRead,
} from './services/api'

import './App.css'
import { createSocketConnection } from './services/socket'

// Convert a database message into the format ChatWindow displays.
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
    status: message.status || 'sent',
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

  // Refs
  const selectionRequest = useRef(0)
  const socketRef = useRef(null)
  const joinedConversationRef = useRef(null)
  const activeConversationRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  // Keep the active conversation ID available to socket listeners
  // without reconnecting the socket every time the conversation changes.
  activeConversationRef.current = activeConversation?._id || null

  const [showMobileChat, setShowMobileChat] = useState(false)
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false)
  // Restore login session.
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

  // Load registered users after login.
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
    if (!token || !currentUser) return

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

    // Receive new messages.
    socket.on('message:new', (newMessage) => {
      const conversationId = String(
        newMessage.conversation?._id || newMessage.conversation
      )

      const senderId = String(
        newMessage.sender?._id || newMessage.sender
      )

      const currentUserId = String(currentUser._id || currentUser.id)

      // Acknowledge delivery when another user sent this message.
      if (senderId !== currentUserId) {
        socket.emit('message:delivered', {
          messageId: newMessage._id,
        })
      }

      // Only display messages belonging to the currently open chat.
      if (conversationId !== String(activeConversationRef.current)) {
        return
      }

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

      // If the chat is open, immediately mark the received message as seen.
      if (senderId !== currentUserId) {
        markConversationAsRead(token, conversationId)
          .then((data) => {
            const seenIds = new Set(
              (data.messageIds || []).map(String)
            )

            setMessages((previousMessages) =>
              previousMessages.map((message) =>
                seenIds.has(String(message.id))
                  ? { ...message, status: 'seen' }
                  : message
              )
            )
          })
          .catch((error) => {
            console.error('Could not mark message as seen:', error.message)
          })
      }
    })

    socket.on('typing:start', ({ conversationId}) => {
      if (String(conversationId) !== String(activeConversationRef.current)) {
        return
      }
      clearTimeout(typingTimeoutRef.current)

      setIsOtherUserTyping(true)

      typingTimeoutRef.current = setTimeout(() => {
        setIsOtherUserTyping(false)
      }, 3000)
    })

    socket.on('typing:stop', ({ conversationId, userId }) => {
      if (String(conversationId) !== String(activeConversationRef.current)) {
        return
      }
      clearTimeout(typingTimeoutRef.current)
      setIsOtherUserTyping(false)
    })

    // Remove deleted messages from the active conversation.
    socket.on('message:deleted', ({ conversationId, messageId }) => {
      if (
        String(conversationId) !==
        String(activeConversationRef.current)
      ) {
        return
      }

      setMessages((previousMessages) =>
        previousMessages.filter(
          (message) => String(message.id) !== String(messageId)
        )
      )
    })

    // Update outgoing messages when the recipient receives them.
    socket.on('messages:delivered', ({ messageIds }) => {
      const deliveredIds = new Set((messageIds || []).map(String))

      setMessages((previousMessages) =>
        previousMessages.map((message) => {
          if (
            message.sender === 'You' &&
            deliveredIds.has(String(message.id)) &&
            message.status !== 'seen'
          ) {
            return { ...message, status: 'delivered' }
          }

          return message
        })
      )
    })

    // Update outgoing messages when the recipient reads them.
    socket.on('messages:seen', ({ messageIds }) => {
      const seenIds = new Set((messageIds || []).map(String))

      setMessages((previousMessages) =>
        previousMessages.map((message) =>
          message.sender === 'You' && seenIds.has(String(message.id))
            ? { ...message, status: 'seen' }
            : message
        )
      )
    })

    return () => {
      socket.off('typing:start')
      socket.off('typing:stop')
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

    if (
      previousConversationId &&
      previousConversationId !== conversationId
    ) {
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

  // Register.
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

  // Login.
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

  // Logout.
  function handleLogout() {
    clearTimeout(typingTimeoutRef.current)
    setIsOtherUserTyping(false)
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

  // Open an existing conversation or create a new one.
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

      // Ignore the response if another user was selected meanwhile.
      if (requestNumber !== selectionRequest.current) return

      setActiveConversation(conversation)

      const messageData = await getConversationMessages(
        token,
        conversation._id
      )

      if (requestNumber !== selectionRequest.current) return

      const formattedMessages = messageData.messages.map((message) =>
        formatMessage(message, currentUser)
      )

      setMessages(formattedMessages)

      // Mark messages from the other participant as seen.
      try {
        const readData = await markConversationAsRead(
          token,
          conversation._id
        )

        if (requestNumber !== selectionRequest.current) return

        const seenIds = new Set(
          (readData.messageIds || []).map(String)
        )

        setMessages((previousMessages) =>
          previousMessages.map((message) =>
            seenIds.has(String(message.id))
              ? { ...message, status: 'seen' }
              : message
          )
        )
      } catch (readError) {
        console.error('Could not mark conversation as seen:', readError.message)
      }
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

  // Save a message in MongoDB.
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

      setMessages((previousMessages) =>
        previousMessages.filter(
          (message) => message.id !== messageId
        )
      )
    } catch (error) {
      setMessagesError(error.message)
    }
  }
  function handleTyping(){
    const socket = socketRef.current
    if(!socket|| !activeConversation) return
    socket.emit('typing:start',{conversationId: activeConversation._id

    })
  }
  function handleStopTyping() {
    const socket = socketRef.current

    if (!socket || !activeConversation) return

    socket.emit('typing:stop', {
      conversationId: activeConversation._id,
    })
  }

  // Restore-session loading screen.
  if (authLoading) {
    return (
      <div className="auth-loading">
        Checking your Chatzy session...
      </div>
    )
  }

  // Login and registration.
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

  // Main Chatzy application.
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
        onTyping={handleTyping}
        onStopTyping={handleStopTyping}
        onDeleteMessage={handleDeleteMessage}
        loading={messagesLoading}
        error={messagesError}
        isOtherUserTyping={isOtherUserTyping}
        sending={sending}
        onBack={() => setShowMobileChat(false)}
      />
    </div>
  )
}

export default App