const { v4: uuidv4 } = require('uuid')
const prisma = require('../config/db')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

async function listWishlists(req, res, next) {
  try {
    const userId = req.user.id

    const rows = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            images: {
              where: { isPrimary: true },
              take: 1,
              select: { url: true },
            },
            variants: {
              where: { isActive: true },
              select: { id: true, stockQty: true, price: true },
            },
          },
        },
      },
    })

    const data = rows.map((w) => {
      const primaryImage = w.product.images?.[0]?.url ?? null
      const variants = w.product.variants ?? []
      const inStock = variants.some((v) => Number(v.stockQty) > 0)
      const prices = variants.map((v) => decimalToNumber(v.price)).filter((x) => Number.isFinite(x))
      const price = prices.length ? Math.min(...prices) : null
      const defaultVariantId = variants.length > 0 ? variants[0].id : null
      return {
        id: w.productId,
        productId: w.productId,
        name: w.product.name,
        price,
        primaryImage,
        inStock,
        defaultVariantId
      }
    })

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

async function addToWishlist(req, res, next) {
  try {
    const userId = req.user.id
    const { productId } = req.body

    const existing = await prisma.wishlist.findFirst({ where: { userId, productId } })
    if (existing) {
      return res.status(200).json({ success: true, data: existing })
    }

    const created = await prisma.wishlist.create({ data: { userId, productId } })
    return res.status(201).json({ success: true, data: created })
  } catch (err) {
    return next(err)
  }
}

async function removeFromWishlist(req, res, next) {
  try {
    const userId = req.user.id
    const productId = req.params.productId

    await prisma.wishlist.deleteMany({ where: { userId, productId } })
    return res.json({ success: true, data: { removed: true } })
  } catch (err) {
    return next(err)
  }
}

async function shareWishlist(req, res, next) {
  try {
    const userId = req.user.id

    const items = await prisma.wishlist.findMany({ where: { userId }, select: { id: true } })
    if (!items.length) {
      return res.status(400).json({ success: false, error: { code: 'WISHLIST_EMPTY' } })
    }

    // Pick one row to store the unique shareToken; public endpoint uses the token to derive userId.
    const token = uuidv4()
    await prisma.wishlist.update({
      where: { id: items[0].id },
      data: { shareToken: token },
    })

    const base = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173'
    const shareUrl = `${base}/wishlist/${token}`

    return res.json({ success: true, data: { shareToken: token, shareUrl } })
  } catch (err) {
    return next(err)
  }
}

async function publicWishlist(req, res, next) {
  try {
    const token = String(req.params.token)

    const seed = await prisma.wishlist.findFirst({
      where: { shareToken: token },
      select: { userId: true },
    })

    if (!seed) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })

    const rows = await prisma.wishlist.findMany({
      where: { userId: seed.userId },
      include: {
        product: {
          include: {
            images: { where: { isPrimary: true }, take: 1, select: { url: true } },
            variants: { where: { isActive: true }, select: { stockQty: true, price: true } },
          },
        },
      },
    })

    const data = rows.map((w) => {
      const primaryImage = w.product.images?.[0]?.url ?? null
      const variants = w.product.variants ?? []
      const inStock = variants.some((v) => Number(v.stockQty) > 0)
      const prices = variants.map((v) => decimalToNumber(v.price)).filter((x) => Number.isFinite(x))
      const price = prices.length ? Math.min(...prices) : null
      return {
        productId: w.productId,
        name: w.product.name,
        price,
        primaryImage,
        inStock,
      }
    })

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listWishlists, addToWishlist, removeFromWishlist, shareWishlist, publicWishlist }

