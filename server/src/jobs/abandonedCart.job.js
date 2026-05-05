const cron = require('node-cron')
const prisma = require('../config/db')
const { sendAbandonedCartEmail } = require('../services/email.service')

// Runs every day at 10:00 AM
const startAbandonedCartJob = () => {
  cron.schedule('0 10 * * *', async () => {
    console.log('[Cron] Running Abandoned Cart Job...')
    try {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      
      const dayBeforeYesterday = new Date()
      dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2)

      // Find users who have items in their cart that were updated between 24 and 48 hours ago
      // and who want marketing emails.
      const usersWithOldCarts = await prisma.user.findMany({
        where: {
          wantsMarketingEmails: true,
          cartItems: {
            some: {
              updatedAt: {
                lte: yesterday,
                gt: dayBeforeYesterday
              }
            }
          }
        },
        select: {
          id: true,
          email: true,
          fullName: true
        }
      })

      const clientUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173'

      for (const user of usersWithOldCarts) {
        await sendAbandonedCartEmail({
          toEmail: user.email,
          fullName: user.fullName,
          clientUrl
        })
        console.log(`[Cron] Sent abandoned cart email to ${user.email}`)
      }
    } catch (error) {
      console.error('[Cron] Error in Abandoned Cart Job:', error)
    }
  })
}

module.exports = startAbandonedCartJob
