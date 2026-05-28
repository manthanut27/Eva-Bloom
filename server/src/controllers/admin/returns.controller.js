const prisma = require('../../config/db')
const { createAuditLog } = require('../../services/audit.service')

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

    const returns = await prisma.return.findMany({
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

    const returnReq = await prisma.return.findUnique({
      where: { id },
      include: { 
        order: { include: { items: true } },
        user: true,
      },
    })

    if (!returnReq) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })
    }

    if (returnReq.status !== 'REQUESTED') {
      return res.status(400).json({ success: false, error: { message: 'Request is already processed' } })
    }

    const updated = await prisma.$transaction(async (tx) => {
      // 1. Update the return request
      const reqUpdated = await tx.return.update({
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

    // Issue 4: Razorpay Refund Integration
    if (status === 'APPROVED') {
      const razorpay = require('../../config/razorpay')
      const paymentRow = await prisma.payment.findUnique({
        where: { orderId: returnReq.orderId }
      })

      if (paymentRow && paymentRow.razorpayPaymentId) {
        try {
          const refundAmountVal = returnReq.refundAmount || returnReq.order.totalAmount
          const amountInPaise = Math.round(decimalToNumber(refundAmountVal) * 100)

          const refundResult = await razorpay.payments.refund(paymentRow.razorpayPaymentId, {
            amount: amountInPaise,
            notes: { reason: `Return Approved: ${returnReq.id}` }
          })

          await prisma.$transaction(async (tx) => {
            // Update payment record with refund information
            await tx.payment.update({
              where: { id: paymentRow.id },
              data: {
                refundId: refundResult.id,
                refundAmount: decimalToNumber(refundResult.amount / 100),
                refundedAt: new Date(),
                status: 'REFUNDED'
              }
            })

            // Update Return status to REFUNDED in DB
            await tx.return.update({
              where: { id },
              data: {
                status: 'REFUNDED',
                refundAmount: decimalToNumber(refundResult.amount / 100)
              }
            })

            // Update Order payment status to REFUNDED
            await tx.order.update({
              where: { id: returnReq.orderId },
              data: { paymentStatus: 'REFUNDED' }
            })
          })

          // Issue 10: Dispatch refund confirmation email
          const { sendRefundConfirmationEmail } = require('../../services/email.service')
          sendRefundConfirmationEmail({
            toEmail: returnReq.user.email,
            fullName: returnReq.user.fullName,
            orderNumber: returnReq.order.orderNumber,
            refundAmount: decimalToNumber(refundResult.amount / 100),
            refundId: refundResult.id,
          }).catch((err) => console.error('Failed to send refund confirmation email:', err.message))

          // Set the final returned object status to REFUNDED so the client knows
          updated.status = 'REFUNDED'
          updated.refundAmount = decimalToNumber(refundResult.amount / 100)
        } catch (refundErr) {
          console.error('Razorpay refund failed:', refundErr.message)
        }
      }
    }

    // Issue 9: Dispatch return approval/rejection email
    const { sendReturnOutcomeEmail } = require('../../services/email.service')
    sendReturnOutcomeEmail({
      toEmail: returnReq.user.email,
      fullName: returnReq.user.fullName,
      orderNumber: returnReq.order.orderNumber,
      status: updated.status, // APPROVED, REJECTED or REFUNDED
      adminNote: returnReq.adminNote || '',
    }).catch((err) => console.error('Failed to send return outcome email:', err.message))

    await createAuditLog({
      adminId: req.user.id,
      action: status === 'APPROVED' ? 'return.approve' : 'return.reject',
      entityType: 'return',
      entityId: updated.id,
      diff: { before: returnReq, after: updated },
      ipAddress: req.ip,
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listAdminReturns, updateReturnStatus }
