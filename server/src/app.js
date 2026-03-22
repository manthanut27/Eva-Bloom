require('dotenv').config()
const express    = require('express')
const cors       = require('cors')
const helmet     = require('helmet')
const { apiLimiter }   = require('./middleware/rateLimiter.middleware')
const { errorHandler } = require('./middleware/errorHandler.middleware')

const app = express()

app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use('/api/', apiLimiter)

// Health check — always works
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', time: new Date().toISOString() })
})

// Routes — uncomment as you build each one
// const authRoutes    = require('./routes/auth.routes')
// app.use('/api/auth', authRoutes)

app.use((req, res) => res.status(404).json({
  success: false, error: { code: 'NOT_FOUND', message: `${req.method} ${req.path} not found` }
}))
app.use(errorHandler)
module.exports = app
