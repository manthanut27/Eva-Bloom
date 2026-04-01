function httpError(statusCode, code, message) {
  const err = new Error(message ?? code)
  err.statusCode = statusCode
  err.code = code
  return err
}

function toNumber(v) {
  if (v == null) return null
  if (typeof v === 'number') return v
  if (typeof v === 'string') return Number(v)
  if (typeof v === 'object' && typeof v.toNumber === 'function') return v.toNumber()
  return Number(v)
}

async function validateCoupon({ tx, couponCode, subtotal }) {
  if (!couponCode) return { couponId: null, discountAmount: 0 }

  const coupon = await tx.coupon.findUnique({
    where: { code: couponCode },
  })

  if (!coupon) throw httpError(422, 'COUPON_NOT_FOUND', 'Coupon not found')
  if (!coupon.isActive) throw httpError(422, 'COUPON_INACTIVE', 'Coupon is inactive')
  if (coupon.expiresAt && coupon.expiresAt.getTime() <= Date.now()) {
    throw httpError(422, 'COUPON_EXPIRED', 'Coupon expired')
  }

  const maxUses = coupon.maxUses == null ? null : Number(coupon.maxUses)
  const usedCount = Number(coupon.usedCount)
  if (maxUses != null && usedCount >= maxUses) {
    throw httpError(422, 'COUPON_EXHAUSTED', 'Coupon exhausted')
  }

  const minOrderValue = coupon.minOrderValue == null ? null : toNumber(coupon.minOrderValue)
  const sub = Number(subtotal)
  if (minOrderValue != null && sub < minOrderValue) {
    throw httpError(422, 'COUPON_MIN_NOT_MET', `Minimum order of ₹${minOrderValue} required`)
  }

  const value = toNumber(coupon.value)
  let discount = 0

  if (coupon.type === 'PERCENT') {
    discount = (sub * value) / 100
  } else if (coupon.type === 'FLAT') {
    discount = Math.min(value, sub)
  }

  const discountAmount = Math.max(0, Math.round(discount * 100) / 100)
  
  return {
    couponId: coupon.id,
    discountAmount,
    couponType: coupon.type,
    couponValue: value,
    maxUses
  }
}

async function validateAndApplyCoupon({ tx, couponCode, subtotal }) {
  if (!couponCode) return { couponId: null, discountAmount: 0 }

  // 1. Dry run validation
  const { couponId, discountAmount, maxUses } = await validateCoupon({ tx, couponCode, subtotal })

  // 2. Increment usage atomically if it has a max use, else simply increment
  if (maxUses != null) {
    const updated = await tx.coupon.updateMany({
      where: { id: couponId, usedCount: { lt: maxUses } },
      data: { usedCount: { increment: 1 } },
    })
    if (updated.count === 0) throw httpError(422, 'COUPON_EXHAUSTED', 'Coupon exhausted during checkout')
  } else {
    await tx.coupon.update({
      where: { id: couponId },
      data: { usedCount: { increment: 1 } },
    })
  }

  return { couponId, discountAmount }
}

module.exports = { validateCoupon, validateAndApplyCoupon }

