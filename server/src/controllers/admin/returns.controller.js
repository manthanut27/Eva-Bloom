const prisma = require('../../config/db')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

async function listAdminReturns(req, res, next) {
  try {
    const status = req.query.status ? String(req.query.status).toUpperCase() : undefined

    const where = {}
    if (status && status !== 'ALL') where.status = status

    const returns = await prisma.returnRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        order: {
          select: {
            orderNumber: true,
            totalAmount: true,
            user: { select: { fullName: true, email: true } },
          },
        },
      },
    })

    const data = returns.map((r) => ({
      id: r.id,
      orderId: r.orderId,
      orderNumber: r.order.orderNumber,
      customerName: r.order.user?.fullName || 'Guest',
      customerEmail: r.order.user?.email,
      reason: r.reason,
      refundAmount: r.refundAmount ? decimalToNumber(r.refundAmount) : decimalToNumber(r.order.totalAmount),
      status: r.status,
      createdAt: r.createdAt,
    }))

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

async function updateReturnStatus(req, res, next) {
  try {
    const id = req.params.id
    const { status } = req.body

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid status' } })
    }

    const returnReq = await prisma.returnRequest.findUnique({
      where: { id },
      include: { order: { include: { items: true } } },
    })

    if (!returnReq) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })
    }

    if (returnReq.status !== 'PENDING') {
      return res.status(400).json({ success: false, error: { message: 'Request is already processed' } })
    }

    const updated = await prisma.$transaction(async (tx) => {
      // 1. Update the return request
      const reqUpdated = await tx.returnRequest.update({
        where: { id },
        data: { status },
      })

      // 2. If approved, we need to restock inventory
      if (status === 'APPROVED') {
        for (const item of returnReq.order.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stockQty: { increment: item.quantity } },
            })
          }
        }
      }

      return reqUpdated
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listAdminReturns, updateReturnStatus }
