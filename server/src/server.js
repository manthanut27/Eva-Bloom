require('dotenv').config()
require('@babel/register')({
  presets: ['@babel/preset-react'],
})

const Sentry = require('@sentry/node')
const { nodeProfilingIntegration } = require('@sentry/profiling-node')

const app    = require('./app')
const prisma = require('./config/db')
const { initJobs } = require('./jobs')

const PORT   = process.env.PORT || 3000

// Initialize Sentry BEFORE app.listen
Sentry.init({
  dsn: process.env.SENTRY_DSN || '',
  integrations: [
    nodeProfilingIntegration(),
  ],
  tracesSampleRate: 1.0, 
  profilesSampleRate: 1.0,
})

Sentry.setupExpressErrorHandler(app);

async function main() {
  try {
    await prisma.$connect()
    console.log('Database connected')

    // Start background jobs
    initJobs()
  } catch (err) {
    console.error('Database connection failed:', err.message)
    console.error('Check your DATABASE_URL in .env')
    process.exit(1)
  }
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
    console.log(`Health: http://localhost:${PORT}/api/health`)
  })
}

main()
process.on('SIGINT',  async () => { await prisma.$disconnect(); process.exit(0) })
process.on('SIGTERM', async () => { await prisma.$disconnect(); process.exit(0) })
