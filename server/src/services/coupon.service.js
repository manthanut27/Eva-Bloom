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

async function validateAndApplyCoupon({ tx, couponCode, subtotal }) {
  if (!couponCode) {
    return { couponId: null, discountAmount: 0 }
  }

  const coupon = await tx.coupon.findUnique({
    where: { code: couponCode },
    select: {
      id: true,
      code: true,
      type: true,
      value: true,
      minOrderValue: true,
      maxUses: true,
      usedCount: true,
      expiresAt: true,
      isActive: true,
    },
  })

  // 1. Code exists?
  if (!coupon) throw httpError(422, 'COUPON_NOT_FOUND', 'Coupon not found')

  // 2. is_active = true?
  if (!coupon.isActive) throw httpError(422, 'COUPON_INACTIVE', 'Coupon is inactive')

  // 3. expires_at > now?
  if (coupon.expiresAt && coupon.expiresAt.getTime() <= Date.now()) {
    throw httpError(422, 'COUPON_EXPIRED', 'Coupon expired')
  }

  // 4. used_count < max_uses?
  const maxUses = coupon.maxUses == null ? null : Number(coupon.maxUses)
  const usedCount = Number(coupon.usedCount)
  if (maxUses != null && usedCount >= maxUses) {
    throw httpError(422, 'COUPON_EXHAUSTED', 'Coupon exhausted')
  }

  // 5. subtotal >= min_order?
  const minOrderValue = coupon.minOrderValue == null ? null : toNumber(coupon.minOrderValue)
  const sub = Number(subtotal)
  if (minOrderValue != null && sub < minOrderValue) {
    throw httpError(422, 'COUPON_MIN_NOT_MET', 'Minimum order value not met')
  }

  const value = toNumber(coupon.value)
  let discount = 0

  // 6/7. discount calculation
  if (coupon.type === 'PERCENT') {
    discount = (sub * value) / 100
  } else if (coupon.type === 'FLAT') {
    discount = Math.min(value, sub)
  } else {
    discount = 0
  }

  // Normalize to 2 decimals for stability.
  const discountAmount = Math.max(0, Math.round(discount * 100) / 100)

  // Increment usedCount atomically when coupon has maxUses.
  if (maxUses != null) {
    const updated = await tx.coupon.updateMany({
      where: { id: coupon.id, usedCount: { lt: maxUses } },
      data: { usedCount: { increment: 1 } },
    })
    if (updated.count === 0) throw httpError(422, 'COUPON_EXHAUSTED', 'Coupon exhausted')
  } else {
    await tx.coupon.update({
      where: { id: coupon.id },
      data: { usedCount: { increment: 1 } },
    })
  }

  return { couponId: coupon.id, discountAmount }
}

module.exports = { validateAndApplyCoupon }

