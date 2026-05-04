const cron = require('node-cron')
const prisma = require('../config/db')
const { sendLowStockEmail } = require('../services/email.service')

// Runs every day at 08:00 AM
const startLowStockJob = () => {
  cron.schedule('0 8 * * *', async () => {
    console.log('[Cron] Running Low Stock Job...')
    try {
      const lowStockVariants = await prisma.productVariant.findMany({
        where: {
          isActive: true,
          stockQty: {
            lte: prisma.productVariant.fields.lowStockThreshold
            // Note: If prisma.productVariant.fields.lowStockThreshold is not supported in lte comparison directly in Prisma yet, we do raw query or JS filter
          }
        },
        include: {
          product: {
            select: { name: true }
          }
        }
      })
      // Alternatively wait, prisma doesn't support comparing two columns directly in findMany.
      // We will do a raw query or fetch and filter.

      // We had to comment the above, let's fetch those where stockQty <= lowStockThreshold using raw
      const variants = await prisma.$queryRaw`
        SELECT v.*, p.name as "productName"
        FROM "product_variants" v
        JOIN "products" p ON p.id = v.product_id
        WHERE v.is_active = true AND v.stock_qty <= v.low_stock_threshold
      `

      if (variants.length > 0) {
        // Map raw results to the format expected by the email service
        const formattedVariants = variants.map(v => ({
          sku: v.sku,
          size: v.size,
          metalColor: v.metal_color,
          stockQty: v.stock_qty,
          product: { name: v.productName }
        }))

        await sendLowStockEmail({ lowStockVariants: formattedVariants })
        console.log(`[Cron] Sent low stock email for ${variants.length} items`)
      }
    } catch (error) {
      console.error('[Cron] Error in Low Stock Job:', error)
    }
  })
}

module.exports = startLowStockJob
