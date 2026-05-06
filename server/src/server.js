require('dotenv').config()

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
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`)
    console.log(`Health: http://0.0.0.0:${PORT}/api/health`)
  })
}

main()
process.on('SIGINT',  async () => { await prisma.$disconnect(); process.exit(0) })
process.on('SIGTERM', async () => { await prisma.$disconnect(); process.exit(0) })
