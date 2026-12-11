
const express = require('express')
const cors = require('cors')
const http = require('http')
require('dotenv').config()

const connectDB = require('./src/config/db')
const initializeSocket = require('./src/config/socket')

const userRoutes = require('./src/routes/userRoutes')
const conversationRoutes = require('./src/routes/conversationRoutes')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/users', userRoutes)
app.use('/api/conversations', conversationRoutes)

app.get('/', (req, res) => {
  res.send('Welcome to Chatzy API!')
})

app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Chatzy API is working!',
    project: 'Chatzy MERN Application',
  })
})

// Create one HTTP server for Express and Socket.IO.
const server = http.createServer(app)

// Initialize Socket.IO and make it available to controllers.
const io = initializeSocket(server)
app.set('io', io)

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  server.listen(PORT, () => {
    console.log(`Chatzy server running on port ${PORT}`)
  })
}

startServer()
