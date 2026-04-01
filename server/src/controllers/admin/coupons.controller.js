const prisma = require('../../config/db')
const { sanitizeText } = require('../../lib/sanitize')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

async function listAdminCoupons(req, res, next) {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' }
    })

    const data = coupons.map(c => ({
      id: c.id,
      code: c.code,
      type: c.type,
      value: decimalToNumber(c.value),
      minOrderValue: decimalToNumber(c.minOrderValue),
      maxUses: c.maxUses,
      usedCount: c.usedCount,
      expiresAt: c.expiresAt,
      isActive: c.isActive
    }))

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

async function createCoupon(req, res, next) {
  try {
    const { code, type, value, minOrderValue, maxUses, expiresAt, isActive } = req.body

    if (!code || !type || value == null) {
      return res.status(400).json({ success: false, error: { message: 'Code, type, and value are required' } })
    }

    const existing = await prisma.coupon.findUnique({ where: { code: sanitizeText(code).toUpperCase() } })
    if (existing) {
      return res.status(400).json({ success: false, error: { message: 'Coupon code already exists' } })
    }

    const created = await prisma.coupon.create({
      data: {
        code: sanitizeText(code).toUpperCase(),
        type, // 'PERCENT' or 'FLAT'
        value,
        minOrderValue: minOrderValue || null,
        maxUses: maxUses || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: isActive !== false
      }
    })

    return res.status(201).json({ success: true, data: Object.assign({}, created, {
       value: decimalToNumber(created.value),
       minOrderValue: decimalToNumber(created.minOrderValue)
    })})
  } catch (err) {
    return next(err)
  }
}

async function toggleCoupon(req, res, next) {
  try {
    const id = req.params.id
    const { isActive } = req.body

    const updated = await prisma.coupon.update({
      where: { id },
      data: { isActive: Boolean(isActive) }
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

async function deleteCoupon(req, res, next) {
  try {
    const id = req.params.id

    await prisma.coupon.delete({ where: { id } })
    return res.json({ success: true, data: { message: 'Coupon deleted' } })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listAdminCoupons, createCoupon, toggleCoupon, deleteCoupon }
