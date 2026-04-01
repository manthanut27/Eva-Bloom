const { createRazorpayOrder } = require('../services/payment.service')
const prisma = require('../config/db')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

const ORDER_STATUS_RANK = {
  PENDING: 0,
  CONFIRMED: 1,
  DISPATCHED: 2,
  DELIVERED: 3,
  CANCELLED: -1,
}

async function createOrder(req, res, next) {
  try {
    const userId = req.user.id
    const { addressId, couponCode } = req.body

    const result = await createRazorpayOrder({ userId, addressId, couponCode })

    return res.status(201).json({ success: true, data: result })
  } catch (err) {
    return next(err)
  }
}

async function validateCouponApi(req, res, next) {
  try {
    const { couponCode } = req.body
    if (!couponCode) return res.json({ success: true, data: { discountAmount: 0 } })

    // We need the user's cart subtotal to validate against the coupon's minOrderValue
    const userId = req.user.id
    const cartItems = await prisma.cartItem.findMany({
      where: { cart: { userId } },
      include: { variant: { include: { product: true } } },
    })

    let subtotal = 0
    for (const item of cartItems) {
      if (!item.variant) continue
      const price = decimalToNumber(item.variant.price) || decimalToNumber(item.variant.product.basePrice) || 0
      subtotal += price * item.quantity
    }

    const { validateCoupon } = require('../services/coupon.service')
    const result = await validateCoupon({ tx: prisma, couponCode, subtotal })
    
    return res.json({ success: true, data: { discountAmount: result.discountAmount } })
  } catch (err) {
    // Return friendly errors for exhausted/min-order-not-met, etc.
    if (err.statusCode === 422) {
      return res.status(422).json({ success: false, error: { message: err.message, code: err.code } })
    }
    return next(err)
  }
}

async function listCustomerOrders(req, res, next) {
  try {
    const userId = req.user.id
    const page = Math.max(1, parseInt(req.query.page ?? '1', 10))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit ?? '20', 10)))
    const status = req.query.status ? String(req.query.status) : undefined

    const where = { userId }
    if (status) where.status = status

    const total = await prisma.order.count({ where })
    const totalPages = Math.ceil(total / limit) || 1
    const safePage = Math.min(page, totalPages)

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (safePage - 1) * limit,
      take: limit,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true,
        totalAmount: true,
        createdAt: true,
      },
    })

    const data = orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      totalAmount: decimalToNumber(o.totalAmount),
      createdAt: o.createdAt,
    }))

    return res.json({
      success: true,
      data,
      meta: { total, page: safePage, limit, totalPages },
    })
  } catch (err) {
    return next(err)
  }
}

function buildTimeline(status) {
  const orderStatuses = ['PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED']
  const currentRank = ORDER_STATUS_RANK[status] ?? 0
  return orderStatuses.map((s) => {
    const rank = ORDER_STATUS_RANK[s]
    return { status: s, completed: rank <= currentRank }
  })
}

async function getCustomerOrderById(req, res, next) {
  try {
    const userId = req.user.id
    const idOrNumber = String(req.params.id)

    const order = await prisma.order.findFirst({
      where: { userId, OR: [{ id: idOrNumber }, { orderNumber: idOrNumber }] },
      include: {
        items: true,
        payment: true,
      },
    })

    if (!order) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })

    const items = order.items.map((it) => ({
      id: it.id,
      variantId: it.variantId,
      quantity: it.quantity,
      unitPrice: decimalToNumber(it.unitPrice),
      engravingText: it.engravingText ?? null,
      productSnapshot: it.productSnapshot,
    }))

    return res.json({
      success: true,
      data: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotal: decimalToNumber(order.subtotal),
        discountAmount: decimalToNumber(order.discountAmount),
        totalAmount: decimalToNumber(order.totalAmount),
        trackingNumber: order.trackingNumber ?? null,
        createdAt: order.createdAt,
        addressSnapshot: order.addressSnapshot,
        items,
        timeline: buildTimeline(order.status),
      },
    })
  } catch (err) {
    return next(err)
  }
}

module.exports = { createOrder, listCustomerOrders, getCustomerOrderById, validateCouponApi }

