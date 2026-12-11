
const mongoose = require('mongoose')

const User = require('../models/User')
const Conversation = require('../models/Conversation')
const Message = require('../models/Message')

// Create or retrieve a one-to-one conversation
const createConversation = async (req, res) => {
  try {
    const { recipientId } = req.body || {}
    const currentUserId = req.user.userId

    if (!recipientId) {
        return res.status(400).json({
            success: false,
            message: 'Recipient ID is required',
        })
    }

    if (!mongoose.isValidObjectId(recipientId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipient ID',
      })
    }

    if (recipientId === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot start a conversation with yourself',
      })
    }

    const recipient = await User.findById(recipientId)

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found',
      })
    }

    let conversation = await Conversation.findOne({
      participants: {
        $all: [currentUserId, recipientId],
      },
      $expr: {
        $eq: [{ $size: '$participants' }, 2],
      },
    }).populate('participants', 'username email')

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [currentUserId, recipientId],
      })

      conversation = await Conversation.findById(conversation._id)
        .populate('participants', 'username email')
    }

    res.status(200).json({
      success: true,
      conversation,
    })
  } catch (error) {
    console.error('Create conversation error:', error)

    res.status(500).json({
      success: false,
      message: 'Server error while creating conversation',
    })
  }
}

// Get all conversations for the logged-in user
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.userId,
    })
      .populate('participants', 'username email')
      .sort({ updatedAt: -1 })

    res.status(200).json({
      success: true,
      conversations,
    })
  } catch (error) {
    console.error('Get conversations error:', error)

    res.status(500).json({
      success: false,
      message: 'Server error while fetching conversations',
    })
  }
}

// Get messages from a conversation
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation ID',
      })
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user.userId,
    })

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      })
    }

    const messages = await Message.find({
      conversation: conversationId,
    })
      .populate('sender', 'username email')
      .sort({ createdAt: 1 })

    res.status(200).json({
      success: true,
      messages,
    })
  } catch (error) {
    console.error('Get messages error:', error)

    res.status(500).json({
      success: false,
      message: 'Server error while fetching messages',
    })
  }
}

// Save a message
const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params
    const { text } = req.body

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation ID',
      })
    }

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot be empty',
      })
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user.userId,
    })

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      })
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user.userId,
      text: text.trim(),
    })

    conversation.lastMessage = message.text
    await conversation.save()

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username email')

    
    const io = req.app.get('io')

    io.to(`conversation:${conversationId}`).emit(
    'message:new',
    populatedMessage
    )


    res.status(201).json({
      success: true,
      message: populatedMessage,
    })
  } catch (error) {
    console.error('Send message error:', error)

    res.status(500).json({
      success: false,
      message: 'Server error while sending message',
    })
  }
}

module.exports = {
  createConversation,
  getConversations,
  getMessages,
  sendMessage,
}
