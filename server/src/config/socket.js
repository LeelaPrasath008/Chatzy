const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')
const Conversation = require('../models/Conversation')
const Message = require('../models/Message')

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

    socket.join(`user:${socket.userId}`)

    // Join only conversations the user belongs to.
    socket.on('conversation:join', async (conversationId) => {
      try {
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        })

        if (!conversation) return

        socket.join(`conversation:${conversationId}`)

        // Messages waiting from the other participant are now delivered.
        const pendingMessages = await Message.find({
          conversation: conversationId,
          sender: { $ne: socket.userId },
          status: 'sent',
        }).select('_id')

        if (pendingMessages.length > 0) {
          const messageIds = pendingMessages.map(message => message._id)
          const deliveredAt = new Date()

          await Message.updateMany(
            { _id: { $in: messageIds } },
            {
              $set: {
                status: 'delivered',
                deliveredAt,
              },
            }
          )

          io.to(`conversation:${conversationId}`).emit('messages:delivered', {
            conversationId,
            messageIds: messageIds.map(id => id.toString()),
            deliveredAt,
          })
        }

        console.log(`User joined conversation: ${conversationId}`)
      } catch (error) {
        console.error('Conversation join error:', error.message)
      }
    })

    // The receiving client acknowledges a newly received message.
    socket.on('message:delivered', async ({ messageId } = {}) => {
      try {
        if (!messageId) return

        const message = await Message.findById(messageId)

        if (!message) return

        const conversation = await Conversation.findOne({
          _id: message.conversation,
          participants: socket.userId,
        })

        if (!conversation) return

        // A sender cannot acknowledge their own message as delivered.
        if (message.sender.toString() === socket.userId.toString()) return

        if (message.status !== 'sent') return

        const deliveredAt = new Date()

        message.status = 'delivered'
        message.deliveredAt = deliveredAt
        await message.save()

        io.to(`conversation:${message.conversation}`).emit('messages:delivered', {
          conversationId: message.conversation.toString(),
          messageIds: [message._id.toString()],
          deliveredAt,
        })
      } catch (error) {
        console.error('Message delivery acknowledgement error:', error.message)
      }
    })

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`)
    })

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`)
    })

    socket.on('typing:start',async({conversationId}={})=>{
      try{
        if(!conversationId) return

        const existingConversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        })

        if(!existingConversation) return

        socket.to(`conversation:${conversationId}`).emit('typing:start', 
          {conversationId, userId: socket.userId})

      }catch(error){
        console.error('Typing event error:',error.message)
      }
    })

    socket.on('typing:stop', async({conversationId}={})=>{
      try{
        if(!conversationId)  return 

        const existingConversation =  await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        })

        if (!existingConversation) return

        socket.to(`conversation:${conversationId}`).emit('typing:stop',
          {conversationId, userId: socket.userId})

      }catch(error){
        console.error('Typing event error:',error.message)
      }
    })
  })

  return io
}

module.exports = initializeSocket
