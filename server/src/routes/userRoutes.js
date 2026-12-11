
const express = require('express')
const router = express.Router()

const {
  registerUser,
  loginUser,
  getMyProfile,
  getUsers,
} = require('../controllers/userController')

const protect = require('../middleware/authMiddleware')

// Registration
router.post('/register', registerUser)

// Login
router.post('/login', loginUser)

// Protected profile
router.get('/profile', protect, getMyProfile)

// Get all registered users (excluding current user)
router.get('/', protect, getUsers)

module.exports = router
