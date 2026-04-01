const prisma = require('../../config/db')

async function listPendingReviews(req, res, next) {
  try {
    const reviews = await prisma.review.findMany({
      where: { status: 'PENDING' },
      include: {
        product: { select: { name: true, slug: true } },
        user: { select: { fullName: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    const data = reviews.map(r => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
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

    const updated = await prisma.review.update({
      where: { id },
      data: { status }
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listPendingReviews, updateReviewStatus }
