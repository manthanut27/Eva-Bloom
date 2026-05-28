const redis = require('../config/redis')

async function invalidateCatalog() {
  try {
    const keys = await redis.keys('catalog:list:*')
    if (keys && keys.length > 0) {
      await redis.del(...keys)
      console.log(`[Cache] Invalidated ${keys.length} catalog list caches`)
    }
  } catch (err) {
    console.error('[Cache] Invalidation error for catalog lists:', err.message)
  }
}

async function invalidateProductDetail(slug) {
  if (!slug) return
  try {
    await redis.del(`product:detail:${slug}`)
    console.log(`[Cache] Invalidated product detail cache for slug: ${slug}`)
  } catch (err) {
    console.error(`[Cache] Invalidation error for product detail (${slug}):`, err.message)
  }
}

async function invalidateProduct(slug) {
  await Promise.all([
    invalidateCatalog(),
    invalidateProductDetail(slug)
  ])
}

module.exports = {
  invalidateCatalog,
  invalidateProductDetail,
  invalidateProduct,
}
