const prisma = require('../config/db')
const { sanitizeText } = require('../lib/sanitize')

async function createReturn(req, res, next) {
  try {
    const userId = req.user.id
    const { orderId, reason } = req.body

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      select: { id: true, status: true, orderNumber: true },
    })

    if (!order) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })

    // AC1: only available when status = DELIVERED
    if (order.status !== 'DELIVERED') {
      return res.status(400).json({ success: false, error: { code: 'INVALID_ORDER_STATUS' } })
    }

    const existing = await prisma.return.findFirst({
      where: { orderId: order.id, userId },
      select: { id: true },
    })
    if (existing) {
      return res.status(409).json({ success: false, error: { code: 'RETURN_ALREADY_EXISTS' } })
    }

    const created = await prisma.return.create({
      data: {
        orderId: order.id,
        userId,
        reason: sanitizeText(reason),
        status: 'REQUESTED',
      },
    })

    const { sendReturnAcknowledgementEmail } = require('../services/email.service')
    sendReturnAcknowledgementEmail({
      toEmail: req.user.email,
      fullName: req.user.fullName,
      orderNumber: order.orderNumber,
      reason: created.reason,
    }).catch((err) => console.error('Failed to send return ack email:', err.message))

    return res.status(201).json({ success: true, data: { id: created.id, status: created.status } })
  } catch (err) {
    return next(err)
  }
}

async function listReturns(req, res, next) {
  try {
    const userId = req.user.id
    const returns = await prisma.return.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        order: { select: { id: true, orderNumber: true, status: true } },
      },
    })

    return res.json({
      success: true,
      data: returns.map((r) => ({
        id: r.id,
        orderId: r.orderId,
        orderNumber: r.order?.orderNumber ?? null,
        reason: r.reason,
        status: r.status,
        refundAmount: r.refundAmount == null ? null : (r.refundAmount.toNumber ? r.refundAmount.toNumber() : Number(r.refundAmount)),
        createdAt: r.createdAt,
      })),
    })
  } catch (err) {
    return next(err)
  }
}

module.exports = { createReturn, listReturns }

