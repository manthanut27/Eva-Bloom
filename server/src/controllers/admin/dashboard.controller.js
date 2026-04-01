const prisma = require('../../config/db')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

async function getDashboardMetrics(req, res, next) {
  try {
    // We run multiple queries in parallel for performance.
    
    // 1. Total Orders count (Today vs Yesterday can be complex, let's just do total & yesterday's date filtering)
    const todayStr = new Date().toISOString().split('T')[0]
    const startOfToday = new Date(`${todayStr}T00:00:00.000Z`)
    const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000)

    const [
      totalOrdersToday,
      totalOrdersYesterday,
      pendingOrders,
      pendingReturns,
      activeLowStockVariants,
      recentReviews,
      allCompletedOrders
    ] = await Promise.all([
      // Orders today
      prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
      // Orders yesterday
      prisma.order.count({ where: { createdAt: { gte: startOfYesterday, lt: startOfToday } } }),
      // Pending orders
      prisma.order.count({ where: { status: 'PENDING' } }),
      // Pending returns
      prisma.returnRequest.count({ where: { status: 'PENDING' } }),
      // Low stock variants (Active variants where stockQty <= lowStockThreshold)
      prisma.productVariant.findMany({
        where: { isActive: true, stockQty: { lte: 5 } }, // using 5 as universal threshold to be safe
        include: { product: { select: { name: true } } },
        take: 5,
        orderBy: { stockQty: 'asc' }
      }),
      // Recent pending reviews
      prisma.review.findMany({
        where: { status: 'PENDING' },
        include: { user: { select: { fullName: true } }, product: { select: { name: true } } },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      // Revenue calc (for simplicity, we pull all DELIVERED/DISPATCHED/CONFIRMED that are PAID to sum)
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { paymentStatus: 'PAID', status: { not: 'CANCELLED' } }
      })
    ])

    const totalRevenueDouble = decimalToNumber(allCompletedOrders._sum.totalAmount) || 0
    
    // Calculate simple % increase for 'today' (handle divide by zero)
    let totalOrdersPercent = 0
    if (totalOrdersYesterday > 0) {
      totalOrdersPercent = Math.round(((totalOrdersToday - totalOrdersYesterday) / totalOrdersYesterday) * 100)
    } else if (totalOrdersToday > 0) {
      totalOrdersPercent = 100 // up from 0
    }

    // Calculate last 7 days chart data
    const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000)
    const recentOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        paymentStatus: 'PAID',
        status: { not: 'CANCELLED' }
      },
      select: { createdAt: true, totalAmount: true }
    })

    const chartMap = {}
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo.getTime() + i * 24 * 60 * 60 * 1000)
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      chartMap[label] = { name: label, revenue: 0, orders: 0 }
    }

    recentOrders.forEach(order => {
      const label = order.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      if (chartMap[label]) {
        chartMap[label].orders += 1
        chartMap[label].revenue += decimalToNumber(order.totalAmount) || 0
      }
    })

    const chartData = Object.values(chartMap)

    const data = {
      totalOrdersToday,
      totalOrdersPercent,
      totalRevenue: totalRevenueDouble,
      pendingOrders,
      pendingReturns,
      chartData,
      lowStockAlerts: activeLowStockVariants.map(v => ({
        id: v.id,
        productName: v.product.name,
        variantSize: v.size || 'Default',
        stockQty: v.stockQty
      })),
      recentReviews: recentReviews.map(r => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        customerName: r.user?.fullName || 'Guest',
        productName: r.product?.name
      }))
    }

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

module.exports = { getDashboardMetrics }
