
const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')
const Conversation = require('../models/Conversation')

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  
function initializeSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
    },
  })

  // Authenticate every socket connection using the JWT token.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token

      if (!token) {
        return next(new Error('Authentication required'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.userId = decoded.userId

      next()
    } catch (error) {
      next(new Error('Invalid or expired token'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`)

    // Each user joins their own private room.
    socket.join(`user:${socket.userId}`)

    // Join a conversation only after verifying membership.
    socket.on('conversation:join', async (conversationId) => {
      try {
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        })

        if (!conversation) {
          return
        }

        socket.join(`conversation:${conversationId}`)
        console.log(`User joined conversation: ${conversationId}`)
      } catch (error) {
        console.error('Conversation join error:', error.message)
      }
    })

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`)
    })

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`)
    })
  })

  return io
}

module.exports = initializeSocket
