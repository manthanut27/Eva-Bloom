const crypto = require('crypto')
const prisma = require('../config/db')
const razorpay = require('../config/razorpay')
const { createOrderFromCart } = require('./order.service')
const { deductStockAtomically } = require('./inventory.service')
const { sendOrderConfirmedEmail } = require('./email.service')
const { clearCartForUser } = require('./cart.service')

function httpError(statusCode, code, message) {
  const err = new Error(message ?? code)
  err.statusCode = statusCode
  err.code = code
  return err
}

function safeEqualHex(a, b) {
  if (!a || !b) return false
  const bufA = Buffer.from(String(a))
  const bufB = Buffer.from(String(b))
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function computeRazorpaySignature({ orderId, paymentId, secret }) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
}

function computeWebhookSignature({ rawBody, secret }) {
  return crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
}

async function createRazorpayOrder({ userId, addressId, couponCode }) {
  const currency = 'INR'
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET
  if (!razorpayKeySecret) throw new Error('Missing RAZORPAY_KEY_SECRET')

  // Step 1: Create the order in the DB (only DB operations inside the transaction).
  const created = await prisma.$transaction(async (tx) => {
    return await createOrderFromCart({
      tx,
      userId,
      addressId,
      couponCode,
      paymentMethod: 'RAZORPAY',
      deductStockNow: false,
    })
  }, { timeout: 30000 })

  const amountPaise = Math.round(created.totalAmount * 100)

  // Step 2: Call the external Razorpay API OUTSIDE the transaction.
  const rzOrder = await razorpay.orders.create({
    amount: amountPaise,
    currency,
    receipt: created.orderId,
    payment_capture: 1,
  })

  // Step 3: Update the payment record with the Razorpay order ID.
  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { orderId: created.orderId },
      data: { razorpayOrderId: rzOrder.id },
    })
  }, { timeout: 30000 })

  return {
    orderId: created.orderId,
    orderNumber: created.orderNumber,
    razorpayOrderId: rzOrder.id,
    amount: amountPaise,
    currency,
  }
}

async function confirmOrderCaptureInDbTx({ tx, orderId, paymentId, signature }) {
  // Idempotency: only proceed if order is still PENDING.
  const orderUpdate = await tx.order.updateMany({
    where: { id: orderId, status: 'PENDING', paymentStatus: 'PENDING' },
    data: { status: 'CONFIRMED', paymentStatus: 'PAID' },
  })

  if (orderUpdate.count === 0) {
    return { alreadyConfirmed: true }
  }

  const orderItems = await tx.orderItem.findMany({
    where: { orderId },
    select: { variantId: true, quantity: true },
  })

  const items = orderItems
    .filter((it) => it.variantId)
    .map((it) => ({ variantId: it.variantId, quantity: it.quantity }))

  await deductStockAtomically({ tx, items })

  // Store payment identifiers on the payment record.
  await tx.payment.update({
    where: { orderId },
    data: {
      razorpayPaymentId: paymentId,
      razorpaySignature: signature ?? null,
      status: 'CAPTURED',
    },
  })

  return { alreadyConfirmed: false }
}

async function verifyAndConfirmRazorpayPayment({ userId, razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('Missing RAZORPAY_KEY_SECRET')

  const expected = computeRazorpaySignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    secret,
  })

  if (!safeEqualHex(expected, razorpaySignature)) {
    throw httpError(400, 'INVALID_SIGNATURE', 'Razorpay signature verification failed')
  }

  const paymentRow = await prisma.payment.findUnique({
    where: { razorpayOrderId },
    include: { order: { include: { user: true } } },
  })

  if (!paymentRow?.order) throw httpError(404, 'NOT_FOUND', 'Payment/order not found')

  // Ensure the order belongs to the authenticated user.
  if (userId && paymentRow.order.userId !== userId) {
    throw httpError(403, 'INSUFFICIENT_ROLE', 'Access denied')
  }

  const alreadyConfirmed = await prisma.$transaction(async (tx) => {
    const { alreadyConfirmed } = await confirmOrderCaptureInDbTx({
      tx,
      orderId: paymentRow.order.id,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    })
    return alreadyConfirmed
  })

  if (alreadyConfirmed) {
    return {
      orderId: paymentRow.order.id,
      orderNumber: paymentRow.order.orderNumber,
      status: 'CONFIRMED',
    }
  }

  // Fetch the full order details for the receipt
  const orderDetails = await prisma.order.findUnique({
    where: { id: paymentRow.order.id },
    include: { items: { include: { variant: { include: { product: true } } } } }
  })

  // Best-effort side effects (email + clear cart) after successful DB confirmation.
  await sendOrderConfirmedEmail({
    toEmail: paymentRow.order.user.email,
    fullName: paymentRow.order.user.fullName,
    orderNumber: paymentRow.order.orderNumber,
    totalAmount: paymentRow.order.totalAmount?.toNumber ? paymentRow.order.totalAmount.toNumber() : paymentRow.order.totalAmount,
    items: orderDetails.items.map(i => ({
      name: i.productSnapshot?.name || 'Item',
      quantity: i.quantity,
      price: i.unitPrice?.toNumber ? i.unitPrice.toNumber() : i.unitPrice,
      imageUrl: i.productSnapshot?.imageUrl || null
    })),
    shippingAddress: typeof orderDetails.addressSnapshot === 'string' ? JSON.parse(orderDetails.addressSnapshot) : orderDetails.addressSnapshot
  })

  await clearCartForUser(paymentRow.order.userId)

  return {
    orderId: paymentRow.order.id,
    orderNumber: paymentRow.order.orderNumber,
    status: 'CONFIRMED',
  }
}

async function placeCodOrder({ userId, addressId, couponCode }) {
  const result = await prisma.$transaction(async (tx) => {
    const created = await createOrderFromCart({
      tx,
      userId,
      addressId,
      couponCode,
      paymentMethod: 'COD',
      deductStockNow: true,
    })

    return {
      orderId: created.orderId,
      orderNumber: created.orderNumber,
      status: 'PENDING',
    }
  })

  // Fetch user/order details for email.
  const order = await prisma.order.findUnique({
    where: { id: result.orderId },
    include: { 
      user: true,
      items: { include: { variant: { include: { product: true } } } }
    },
  })

  await sendOrderConfirmedEmail({
    toEmail: order.user.email,
    fullName: order.user.fullName,
    orderNumber: order.orderNumber,
    totalAmount: order.totalAmount?.toNumber ? order.totalAmount.toNumber() : order.totalAmount,
    items: order.items.map(i => ({
      name: i.productSnapshot?.name || 'Item',
      quantity: i.quantity,
      price: i.unitPrice?.toNumber ? i.unitPrice.toNumber() : i.unitPrice,
      imageUrl: i.productSnapshot?.imageUrl || null
    })),
    shippingAddress: typeof order.addressSnapshot === 'string' ? JSON.parse(order.addressSnapshot) : order.addressSnapshot
  })

  await clearCartForUser(userId)

  return result
}

async function handleRazorpayWebhook({ rawBody, signatureHeader }) {
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('Missing RAZORPAY_KEY_SECRET')

  const receivedSignature = signatureHeader ?? ''
  const expected = computeWebhookSignature({ rawBody, secret })
  if (!safeEqualHex(expected, receivedSignature)) {
    throw httpError(400, 'INVALID_SIGNATURE', 'Webhook signature verification failed')
  }

  const parsed = JSON.parse(rawBody.toString('utf8'))
  const eventType = parsed?.event ?? parsed?.payload?.event ?? parsed?.type

  // Only handle payment.captured fallback.
  if (eventType !== 'payment.captured') {
    return { ignored: true }
  }

  const paymentEntity = parsed?.payload?.payment?.entity ?? parsed?.payload?.payment ?? parsed?.payment?.entity
  const razorpayPaymentId = paymentEntity?.id ?? paymentEntity?.payment_id
  const razorpayOrderId = paymentEntity?.order_id ?? paymentEntity?.orderId
  const razorpaySignature = paymentEntity?.signature ?? null

  if (!razorpayPaymentId || !razorpayOrderId) {
    throw httpError(400, 'VALIDATION_ERROR', 'Invalid webhook payload')
  }

  const paymentRow = await prisma.payment.findUnique({
    where: { razorpayOrderId },
    include: { order: { include: { user: true } } },
  })

  if (!paymentRow?.order) {
    // If we can't match the order/payment, treat as ignored to avoid endless retries.
    return { ignored: true }
  }

  const alreadyConfirmed = await prisma.$transaction(async (tx) => {
    const { alreadyConfirmed } = await confirmOrderCaptureInDbTx({
      tx,
      orderId: paymentRow.order.id,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    })
    return alreadyConfirmed
  })

  if (alreadyConfirmed) {
    return { ignored: true }
  }

  // Fetch the full order details for the receipt
  const orderDetails = await prisma.order.findUnique({
    where: { id: paymentRow.order.id },
    include: { items: { include: { variant: { include: { product: true } } } } }
  })

  await sendOrderConfirmedEmail({
    toEmail: paymentRow.order.user.email,
    fullName: paymentRow.order.user.fullName,
    orderNumber: paymentRow.order.orderNumber,
    totalAmount: paymentRow.order.totalAmount?.toNumber ? paymentRow.order.totalAmount.toNumber() : paymentRow.order.totalAmount,
    items: orderDetails.items.map(i => ({
      name: i.productSnapshot?.name || 'Item',
      quantity: i.quantity,
      price: i.unitPrice?.toNumber ? i.unitPrice.toNumber() : i.unitPrice,
      imageUrl: i.productSnapshot?.imageUrl || null
    })),
    shippingAddress: typeof orderDetails.addressSnapshot === 'string' ? JSON.parse(orderDetails.addressSnapshot) : orderDetails.addressSnapshot
  })

  await clearCartForUser(paymentRow.order.userId)

  return { processed: true }
}

module.exports = {
  createRazorpayOrder,
  verifyAndConfirmRazorpayPayment,
  placeCodOrder,
  handleRazorpayWebhook,
}

