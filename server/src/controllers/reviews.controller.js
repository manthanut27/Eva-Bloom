const prisma = require('../config/db')
const { sanitizeText } = require('../lib/sanitize')

function httpError(statusCode, code, message) {
  const err = new Error(message ?? code)
  err.statusCode = statusCode
  err.code = code
  return err
}

async function createReview(req, res, next) {
  try {
    const userId = req.user.id
    const { productId, orderId, rating, title, body, photoUrls } = req.body

    // Verified buyer check:
    // 1) order.userId = req.user.id
    // 2) order contains productId being reviewed (via orderItem.variant.productId)
    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      select: { id: true },
    })
    if (!order) throw httpError(403, 'FORBIDDEN', 'Order not found for this user')

    const hasProductInOrder = await prisma.orderItem.findFirst({
      where: {
        orderId,
        variant: { productId },
      },
      select: { id: true },
    })

    if (!hasProductInOrder) throw httpError(403, 'FORBIDDEN', 'Product not purchased in this order')

    // 3) Check no existing review for this user+order+product
    const existing = await prisma.review.findFirst({
      where: { userId, orderId, productId },
      select: { id: true },
    })
    if (existing) throw httpError(409, 'DUPLICATE_ENTRY', 'Review already exists')

    const created = await prisma.review.create({
      data: {
        userId,
        productId,
        orderId,
        rating,
        title: title == null ? null : sanitizeText(title),
        body: body == null ? null : sanitizeText(body),
        photoUrls: photoUrls ?? [],
        isApproved: false,
      },
      select: {
        id: true,
        rating: true,
        title: true,
        body: true,
        photoUrls: true,
        isApproved: true,
        createdAt: true,
      },
    })

    return res.status(201).json({ success: true, data: created })
  } catch (err) {
    return next(err)
  }
}

async function listApprovedReviewsForProduct(req, res, next) {
  try {
    const productId = String(req.params.productId)

    const reviews = await prisma.review.findMany({
      where: { productId, isApproved: true },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true } },
      },
      select: {
        id: true,
        rating: true,
        title: true,
        body: true,
        photoUrls: true,
        isApproved: true,
        createdAt: true,
        user: { select: { fullName: true } },
      },
    })

    return res.json({
      success: true,
      data: reviews.map((r) => ({
        id: r.id,
        user: { fullName: r.user.fullName },
        rating: r.rating,
        title: r.title,
        body: r.body,
        photoUrls: r.photoUrls ?? [],
        createdAt: r.createdAt,
      })),
    })
  } catch (err) {
    return next(err)
  }
}

module.exports = { createReview, listApprovedReviewsForProduct }

