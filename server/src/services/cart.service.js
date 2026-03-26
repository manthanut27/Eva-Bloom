const prisma = require('../config/db')
const redis = require('../config/redis')
const { sanitizeText } = require('../lib/sanitize')

const CART_TTL_SECONDS = 7 * 24 * 60 * 60
const redisKeyForCart = (userId) => `cart:${userId}`

function toJsonSafe(value) {
  if (value == null) return null
  if (typeof value === 'string') return value
  return JSON.stringify(value)
}

async function readRedisCart(userId) {
  const raw = await redis.get(redisKeyForCart(userId))
  if (!raw) return null
  try {
    return JSON.parse(String(raw))
  } catch {
    // Corrupted cache entry; ignore and rebuild from DB.
    return null
  }
}

async function writeRedisCart(userId, cartObj) {
  await redis.set(redisKeyForCart(userId), JSON.stringify(cartObj ?? {}), { ex: CART_TTL_SECONDS })
}

function throwHttp(statusCode, code, message) {
  const err = new Error(message ?? code)
  err.statusCode = statusCode
  err.code = code
  throw err
}

async function ensureVariantInStock(variantId, requestedQty) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    select: { id: true, isActive: true, stockQty: true },
  })

  if (!variant || !variant.isActive) throwHttp(404, 'NOT_FOUND', 'Variant not found')
  if (!variant.stockQty || variant.stockQty < requestedQty) {
    throwHttp(409, 'OUT_OF_STOCK', 'Requested quantity not available in stock')
  }

  return variant
}

// cartObj shape in redis:
// { [variantId]: { quantity: number, engravingText?: string|null } }
async function syncCartItemToRedis({ userId, variantId, quantity, engravingText }) {
  const current = (await readRedisCart(userId)) ?? {}
  current[variantId] = {
    quantity,
    engravingText: engravingText ?? null,
  }
  await writeRedisCart(userId, current)
}

async function removeCartItemFromRedis({ userId, variantId }) {
  const current = (await readRedisCart(userId)) ?? {}
  if (current[variantId]) delete current[variantId]
  await writeRedisCart(userId, current)
}

async function upsertCartItemInDb({ userId, variantId, quantity, engravingText }) {
  // Find existing cart item (avoid relying on composite unique naming).
  const existing = await prisma.cartItem.findFirst({
    where: { userId, variantId },
    select: { id: true },
  })

  if (existing) {
    const updated = await prisma.cartItem.update({
      where: { id: existing.id },
      data: {
        quantity,
        engravingText: engravingText ?? null,
      },
    })
    return updated
  }

  const created = await prisma.cartItem.create({
    data: {
      userId,
      variantId,
      quantity,
      engravingText: engravingText ?? null,
    },
  })
  return created
}

async function deleteCartItemFromDb({ userId, itemId }) {
  const existing = await prisma.cartItem.findFirst({
    where: { id: itemId, userId },
    select: { id: true, variantId: true },
  })
  if (!existing) throwHttp(404, 'NOT_FOUND', 'Cart item not found')

  await prisma.cartItem.delete({ where: { id: existing.id } })
  return existing.variantId
}

async function loadCartItemsFromDb(userId, variantIdsOpt) {
  const where = { userId }
  if (variantIdsOpt) where.variantId = { in: variantIdsOpt }

  const cartItems = await prisma.cartItem.findMany({
    where,
    select: { id: true, variantId: true, quantity: true, engravingText: true },
  })

  const cartObj = {}
  for (const item of cartItems) {
    cartObj[item.variantId] = { quantity: item.quantity, engravingText: item.engravingText ?? null }
  }

  const itemIdsByVariant = {}
  for (const item of cartItems) {
    itemIdsByVariant[item.variantId] = item.id
  }

  return { cartItems, cartObj, itemIdsByVariant }
}

async function getCartView(userId) {
  // 1) Prefer Redis for quantities/snapshots.
  const redisCart = await readRedisCart(userId)

  let cartObj
  let itemIdsByVariant
  if (redisCart && typeof redisCart === 'object') {
    cartObj = redisCart
    const variantIds = Object.keys(cartObj)
    const { itemIdsByVariant: ids } = await loadCartItemsFromDb(userId, variantIds)
    itemIdsByVariant = ids
  } else {
    const db = await loadCartItemsFromDb(userId)
    cartObj = db.cartObj
    itemIdsByVariant = db.itemIdsByVariant
    // 2) Redis miss: repopulate cache from DB.
    await writeRedisCart(userId, cartObj)
  }

  const variantIds = Object.keys(cartObj)
  if (!variantIds.length) {
    return { items: [], subtotal: 0, itemCount: 0 }
  }

  // 3) Always fetch live prices from DB (never cached).
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    select: {
      id: true,
      sku: true,
      size: true,
      price: true,
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          images: {
            where: { isPrimary: true },
            take: 1,
            select: { url: true },
          },
        },
      },
    },
  })

  // 4) Compute response items.
  const items = []
  let subtotal = 0

  for (const v of variants) {
    const entry = cartObj[v.id] ?? { quantity: 0, engravingText: null }
    const qty = Number(entry.quantity ?? 0)
    if (!qty) continue

    const unitPrice = v.price?.toNumber ? v.price.toNumber() : Number(v.price)
    subtotal += unitPrice * qty

    items.push({
      id: itemIdsByVariant[v.id] ?? null,
      variantId: v.id,
      quantity: qty,
      engravingText: entry.engravingText ?? null,
      variant: {
        sku: v.sku,
        size: v.size,
        price: unitPrice,
        product: {
          name: v.product.name,
          slug: v.product.slug,
          primaryImage: v.product.images?.[0]?.url ?? null,
        },
      },
    })
  }

  return {
    items,
    subtotal,
    itemCount: items.reduce((a, it) => a + it.quantity, 0),
  }
}

async function addOrUpdateCartItem({ userId, variantId, quantity, engravingText }) {
  await ensureVariantInStock(variantId, quantity)

  const safeEngraving = engravingText == null ? null : sanitizeText(engravingText)
  const updated = await upsertCartItemInDb({ userId, variantId, quantity, engravingText: safeEngraving })
  await syncCartItemToRedis({
    userId,
    variantId,
    quantity: updated.quantity,
    engravingText: updated.engravingText ?? null,
  })

  const cart = await getCartView(userId)
  return { cartItem: updated, itemCount: cart.itemCount, cart }
}

async function patchCartItemQuantity({ userId, itemId, quantity }) {
  const existing = await prisma.cartItem.findFirst({
    where: { id: itemId, userId },
    select: { id: true, variantId: true, engravingText: true, quantity: true },
  })
  if (!existing) throwHttp(404, 'NOT_FOUND', 'Cart item not found')

  await ensureVariantInStock(existing.variantId, quantity)

  const updated = await prisma.cartItem.update({
    where: { id: existing.id },
    data: { quantity },
  })

  await syncCartItemToRedis({
    userId,
    variantId: existing.variantId,
    quantity: updated.quantity,
    engravingText: updated.engravingText ?? null,
  })

  const cart = await getCartView(userId)
  return { cartItem: updated, itemCount: cart.itemCount, cart }
}

async function deleteCartItem({ userId, itemId }) {
  const variantId = await deleteCartItemFromDb({ userId, itemId })
  await removeCartItemFromRedis({ userId, variantId })
  const cart = await getCartView(userId)
  return { itemCount: cart.itemCount, cart }
}

async function clearCartForUser(userId) {
  await prisma.cartItem.deleteMany({ where: { userId } })
  // Best-effort cache clear; ignore cache failures so checkout isn't blocked.
  try {
    await redis.del(redisKeyForCart(userId))
  } catch {
    // ignore
  }
}

module.exports = {
  getCartView,
  addOrUpdateCartItem,
  patchCartItemQuantity,
  deleteCartItem,
  clearCartForUser,
}

