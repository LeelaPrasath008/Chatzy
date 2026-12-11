
const express = require('express')
const cors = require('cors')
const http = require('http')
require('dotenv').config()

const connectDB = require('./src/config/db')
const initializeSocket = require('./src/config/socket')

const userRoutes = require('./src/routes/userRoutes')
const conversationRoutes = require('./src/routes/conversationRoutes')

const app = express()

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())

app.use(cors({ origin: allowedOrigins }))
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

const server = http.createServer(app)
const io = initializeSocket(server)

app.set('io', io)

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Chatzy server running on port ${PORT}`)
  })
}

startServer()
