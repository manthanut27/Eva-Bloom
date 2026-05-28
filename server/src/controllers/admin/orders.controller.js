const prisma = require('../../config/db')
const { createAuditLog } = require('../../services/audit.service')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

async function listAdminOrders(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page ?? '1', 10))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit ?? '20', 10)))
    const status = req.query.status ? String(req.query.status) : undefined

    const where = {}
    if (status && status !== 'All') where.status = status.toUpperCase()

    const total = await prisma.order.count({ where })
    const totalPages = Math.ceil(total / limit) || 1
    const safePage = Math.min(page, totalPages)

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (safePage - 1) * limit,
      take: limit,
      include: {
        user: { select: { fullName: true, email: true } },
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
      customerName: o.user?.fullName || 'Guest',
      customerEmail: o.user?.email,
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

async function getAdminOrderById(req, res, next) {
  try {
    const id = String(req.params.id)

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { fullName: true, email: true, phone: true } },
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
        ...order,
        subtotal: decimalToNumber(order.subtotal),
        discountAmount: decimalToNumber(order.discountAmount),
        totalAmount: decimalToNumber(order.totalAmount),
        items,
      },
    })
  } catch (err) {
    return next(err)
  }
}

const { sendOrderDispatchedEmail } = require('../../services/email.service')

async function updateOrderStatus(req, res, next) {
  try {
    const id = String(req.params.id)
    const { status, trackingNumber } = req.body

    const existingOrder = await prisma.order.findUnique({
      where: { id },
      include: { user: true }
    })
    
    if (!existingOrder) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: status ? status.toUpperCase() : undefined,
        trackingNumber: trackingNumber !== undefined ? trackingNumber : undefined,
      },
    })

    // If order was just marked as DISPATCHED and it wasn't before
    if (status && status.toUpperCase() === 'DISPATCHED' && existingOrder.status !== 'DISPATCHED') {
      await sendOrderDispatchedEmail({
        toEmail: existingOrder.user.email,
        fullName: existingOrder.user.fullName,
        orderNumber: existingOrder.orderNumber,
        trackingNumber: updated.trackingNumber || trackingNumber || ''
      }).catch(err => console.error('Failed to send dispatch email', err))
    }

    await createAuditLog({
      adminId: req.user.id,
      action: 'order.status_update',
      entityType: 'order',
      entityId: updated.id,
      diff: { before: existingOrder, after: updated },
      ipAddress: req.ip,
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listAdminOrders, getAdminOrderById, updateOrderStatus }
