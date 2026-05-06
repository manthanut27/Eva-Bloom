const prisma = require('../config/db')
const { Prisma } = require('@prisma/client')
const { validateAndApplyCoupon } = require('./coupon.service')
const { deductStockAtomically } = require('./inventory.service')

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

function round2(n) {
  return Math.round(n * 100) / 100
}

function serializeAddressSnapshot(address) {
  return {
    id: address.id,
    label: address.label ?? null,
    fullName: address.fullName,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 ?? null,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    isDefault: address.isDefault,
  }
}

function serializeProductSnapshot({ product, variant, primaryImageUrl }) {
  return {
    name: product.name,
    sku: variant.sku,
    price: toNumber(variant.price),
    size: variant.size ?? null,
    metalColor: variant.metalColor ?? null,
    stoneType: variant.stoneType ?? null,
    imageUrl: primaryImageUrl ?? null,
  }
}

async function generateOrderNumber({ tx, year }) {
  // Preferred path: if your DB has a postgres sequence.
  try {
    const rows = await tx.$queryRaw`SELECT nextval('order_number_seq')::bigint AS seq`
    const seq = Number(rows?.[0]?.seq)
    if (Number.isFinite(seq) && seq > 0) {
      const padded = String(seq).padStart(5, '0')
      return `JWL-${year}-${padded}`
    }
  } catch {
    // ignore and fallback
  }

  // Fallback: derive next sequence from the latest orderNumber for the year.
  const prefix = `JWL-${year}-`
  const last = await tx.order.findFirst({
    where: { orderNumber: { startsWith: prefix } },
    orderBy: { createdAt: 'desc' },
    select: { orderNumber: true },
  })
  const lastSeq = last?.orderNumber ? Number(last.orderNumber.split('-').pop()) : 0
  const nextSeq = Number.isFinite(lastSeq) ? lastSeq + 1 : 1
  return `JWL-${year}-${String(nextSeq).padStart(5, '0')}`
}

async function createOrderFromCart({
  tx,
  userId,
  addressId,
  couponCode,
  paymentMethod,
  deductStockNow,
}) {
  const cartItems = await tx.cartItem.findMany({
    where: { userId },
    select: {
      id: true,
      variantId: true,
      quantity: true,
      engravingText: true,
    },
  })

  if (!cartItems.length) {
    throw httpError(400, 'CART_EMPTY', 'Cart is empty')
  }

  const variantIds = cartItems.map((c) => c.variantId)
  const address = await tx.address.findFirst({ where: { id: addressId, userId } })
  if (!address) throw httpError(404, 'NOT_FOUND', 'Address not found')

  const variants = await tx.productVariant.findMany({
    where: { id: { in: variantIds } },
    select: {
      id: true,
      sku: true,
      size: true,
      metalColor: true,
      stoneType: true,
      price: true,
      stockQty: true,
      isActive: true,
      lowStockThreshold: true,
      product: {
        select: {
          id: true,
          name: true,
          isActive: true,
          images: {
            where: { isPrimary: true },
            take: 1,
            select: { url: true },
          },
        },
      },
    },
  })

  const variantById = new Map(variants.map((v) => [v.id, v]))

  // Validate cart items + stock.
  let subtotal = 0
  for (const item of cartItems) {
    const v = variantById.get(item.variantId)
    if (!v || !v.isActive || !v.product?.isActive) {
      throw httpError(409, 'OUT_OF_STOCK', 'Cart contains unavailable items')
    }
    const qty = Number(item.quantity)
    if (!Number.isFinite(qty) || qty <= 0) throw httpError(400, 'VALIDATION_ERROR', 'Invalid quantity')
    if (Number(v.stockQty) < qty) throw httpError(409, 'OUT_OF_STOCK', 'Cart stock is not sufficient')

    subtotal += toNumber(v.price) * qty
  }

  subtotal = round2(subtotal)

  const couponResult = await validateAndApplyCoupon({ tx, couponCode, subtotal })
  const discountAmount = round2(couponResult.discountAmount)
  const totalAmount = round2(subtotal - discountAmount)

  const year = new Date().getFullYear()
  const orderNumber = await generateOrderNumber({ tx, year })

  const addressSnapshot = serializeAddressSnapshot(address)

  const order = await tx.order.create({
    data: {
      userId,
      orderNumber,
      status: 'PENDING',
      paymentMethod,
      paymentStatus: 'PENDING',
      subtotal,
      discountAmount,
      totalAmount,
      couponId: couponResult.couponId,
      addressId: address.id,
      addressSnapshot,
    },
    select: { id: true, orderNumber: true, totalAmount: true },
  })

  // Freeze product+variant snapshots per line item.
  await tx.orderItem.createMany({
    data: cartItems.map((item) => {
      const v = variantById.get(item.variantId)
      const primaryImageUrl = v.product.images?.[0]?.url ?? null
      const productSnapshot = serializeProductSnapshot({
        product: v.product,
        variant: v,
        primaryImageUrl,
      })

      return {
        orderId: order.id,
        variantId: item.variantId,
        productSnapshot,
        quantity: item.quantity,
        unitPrice: v.price,
        engravingText: item.engravingText ?? null,
      }
    }),
  })

  // Payment row placeholder.
  await tx.payment.create({
    data: {
      orderId: order.id,
      status: 'CREATED',
      amount: order.totalAmount,
      currency: 'INR',
    },
  })

  if (deductStockNow) {
    const items = cartItems.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))
    await deductStockAtomically({ tx, items })
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    totalAmount: toNumber(order.totalAmount),
    currency: 'INR',
  }
}

module.exports = { createOrderFromCart, generateOrderNumber }

