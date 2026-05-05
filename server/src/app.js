require('dotenv').config()
const express    = require('express')
const cors       = require('cors')
const helmet     = require('helmet')
const cookieParser = require('cookie-parser')
const { apiLimiter }   = require('./middleware/rateLimiter.middleware')
const { errorHandler } = require('./middleware/errorHandler.middleware')

const app = express()

// Trust the first proxy hop (required on Render/Heroku/Railway behind a load balancer).
// Without this, the rate limiter throws: "X-Forwarded-For header is set but trust proxy is false"
app.set('trust proxy', 1)

app.use(helmet())
app.use(cookieParser()) // Must be before routes so req.cookies is populated
app.use(cors({
  origin: function(origin, callback) {
    const allowed = [
      process.env.FRONTEND_URL,
      process.env.CLIENT_URL,
      'http://localhost:5173',
      'http://localhost:3000',
    ].filter(Boolean)

    if (!origin || allowed.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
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
const authRoutes    = require('./routes/auth.routes')
app.use('/api/auth', authRoutes)
const productsRoutes = require('./routes/products.routes')
app.use('/api/products', productsRoutes)

const uploadRoutes = require('./routes/upload.routes')
app.use('/api/upload', uploadRoutes)

const cartRoutes = require('./routes/cart.routes')
app.use('/api/cart', cartRoutes)

const ordersRoutes = require('./routes/orders.routes')
app.use('/api/orders', ordersRoutes)

const paymentsRoutes = require('./routes/payments.routes')
app.use('/api/payments', paymentsRoutes)

const addressesRoutes = require('./routes/addresses.routes')
app.use('/api/users/addresses', addressesRoutes)

const profileRoutes = require('./routes/profile.routes')
app.use('/api/users', profileRoutes)

const returnsRoutes = require('./routes/returns.routes')
app.use('/api/returns', returnsRoutes)

const wishlistsRoutes = require('./routes/wishlists.routes')
app.use('/api/wishlists', wishlistsRoutes)

const reviewsRoutes = require('./routes/reviews.routes')
app.use('/api/reviews', reviewsRoutes)

const adminRoutes = require('./routes/admin/admin.routes')
app.use('/api/admin', adminRoutes)

app.use((req, res) => res.status(404).json({
  success: false, error: { code: 'NOT_FOUND', message: `${req.method} ${req.path} not found` }
}))
app.use(errorHandler)
module.exports = app
