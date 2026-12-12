
const express = require('express')
const router = express.Router()

const protect = require('../middleware/authMiddleware')

const {
  createConversation,
  getConversations,
  getMessages,
  sendMessage,
  deleteMessage,
} = require('../controllers/conversationController')

// All conversation routes require login
router.use(protect)

// Create or retrieve a conversation
router.post('/', createConversation)

// Get my conversations
router.get('/', getConversations)

// Get messages in a conversation
router.get('/:conversationId/messages', getMessages)

// Send a message
router.post('/:conversationId/messages', sendMessage)

// Delete a message for everyone
router.delete(
  '/:conversationId/messages/:messageId',
  deleteMessage
)

module.exports = router
