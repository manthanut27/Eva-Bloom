const startAbandonedCartJob = require('./abandonedCart.job')
const startLowStockJob = require('./lowStock.job')

const initJobs = () => {
  console.log('[Cron] Initializing background jobs...')
  startAbandonedCartJob()
  startLowStockJob()
}

module.exports = { initJobs }
