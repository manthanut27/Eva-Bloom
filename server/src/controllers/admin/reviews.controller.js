const prisma = require('../../config/db')
const { createAuditLog } = require('../../services/audit.service')

async function listPendingReviews(req, res, next) {
  try {
    const reviews = await prisma.review.findMany({
      where: { isApproved: false },
      include: {
        product: { select: { name: true, slug: true } },
        user: { select: { fullName: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    const data = reviews.map(r => ({
      id: r.id,
      rating: r.rating,
      comment: r.body,
      createdAt: r.createdAt,
      productName: r.product?.name || 'Unknown Product',
      customerName: r.user?.fullName || 'Anonymous'
    }))

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

async function updateReviewStatus(req, res, next) {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid status' } })
    }

    const review = await prisma.review.findUnique({ where: { id } })
    if (!review) {
      return res.status(404).json({ success: false, error: { message: 'Review not found' } })
    }

    let updated
    if (status === 'APPROVED') {
      updated = await prisma.review.update({
        where: { id },
        data: { isApproved: true }
      })
    } else {
      updated = await prisma.review.delete({
        where: { id }
      })
    }

    await createAuditLog({
      adminId: req.user.id,
      action: status === 'APPROVED' ? 'review.approve' : 'review.reject',
      entityType: 'review',
      entityId: updated.id,
      diff: { before: review, after: updated },
      ipAddress: req.ip,
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listPendingReviews, updateReviewStatus }
