const prisma = require('../../config/db')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

function normalizeBool(input) {
  if (input === undefined) return undefined
  if (typeof input === 'boolean') return input
  return String(input).toLowerCase() === 'true'
}

async function listProducts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page ?? '1', 10))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit ?? '20', 10)))

    const categorySlug = req.query.category ? String(req.query.category) : undefined
    const material = req.query.material ? String(req.query.material) : undefined
    const purity = req.query.purity ? String(req.query.purity) : undefined
    const metalColor = req.query.metalColor ? String(req.query.metalColor) : undefined
    const stoneType = req.query.stoneType ? String(req.query.stoneType) : undefined

    const minPrice = req.query.minPrice !== undefined ? Number(req.query.minPrice) : undefined
    const maxPrice = req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : undefined

    const featured = normalizeBool(req.query.featured)
    const search = req.query.search ? String(req.query.search).trim().toLowerCase() : undefined
    const sort = req.query.sort ? String(req.query.sort) : 'newest' // price_asc | price_desc | newest | rating

    // Load active products + active variants in one shot, then filter in-memory.
    // This keeps the initial backend simple and correct; we can optimize later.
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(featured === true ? { isFeatured: true } : {}),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: {
          orderBy: { sortOrder: 'asc' },
          take: 1,
          select: { id: true, url: true, altText: true, isPrimary: true, sortOrder: true },
        },
        variants: {
          where: { isActive: true },
          select: {
            id: true,
            sku: true,
            size: true,
            metalColor: true,
            stoneType: true,
            price: true,
            stockQty: true,
            isActive: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const filtered = []
    for (const p of products) {
      if (!p.variants?.length) continue

      if (categorySlug && p.category.slug !== categorySlug) continue
      if (material && p.material !== material) continue
      if (purity && p.purity !== purity) continue

      const prices = p.variants.map((v) => decimalToNumber(v.price))
      const minVariantPrice = Math.min(...prices)

      if (minPrice !== undefined && minVariantPrice < minPrice) continue
      if (maxPrice !== undefined && minVariantPrice > maxPrice) continue

      if (metalColor && !p.variants.some((v) => v.metalColor === metalColor)) continue
      if (stoneType && !p.variants.some((v) => v.stoneType === stoneType)) continue

      if (search) {
        const haystack = `${p.name ?? ''} ${p.description ?? ''} ${p.material ?? ''} ${p.purity ?? ''}`.toLowerCase()
        if (!haystack.includes(search)) continue
      }

      filtered.push({
        product: p,
        minVariantPrice,
      })
    }

    const productIds = filtered.map((x) => x.product.id)

    // Compute review aggregates for rating sorting.
    const reviewRows = await prisma.review.findMany({
      where: { isApproved: true, productId: { in: productIds } },
      select: { productId: true, rating: true },
    })
    const reviewMap = new Map()
    for (const r of reviewRows) {
      const cur = reviewMap.get(r.productId) ?? { sum: 0, count: 0 }
      cur.sum += Number(r.rating)
      cur.count += 1
      reviewMap.set(r.productId, cur)
    }

    const withRating = filtered.map((x) => {
      const agg = reviewMap.get(x.product.id)
      const reviewCount = agg?.count ?? 0
      const averageRating = reviewCount ? agg.sum / reviewCount : 0
      return { ...x, reviewCount, averageRating }
    })

    withRating.sort((a, b) => {
      if (sort === 'price_asc') return a.minVariantPrice - b.minVariantPrice
      if (sort === 'price_desc') return b.minVariantPrice - a.minVariantPrice
      if (sort === 'rating') return b.averageRating - a.averageRating
      // newest default
      return new Date(b.product.createdAt) - new Date(a.product.createdAt)
    })

    const total = withRating.length
    const totalPages = Math.ceil(total / limit) || 1
    const safePage = Math.min(page, totalPages)
    const slice = withRating.slice((safePage - 1) * limit, safePage * limit)

    const data = slice.map((x) => {
      const primary = x.product.images?.[0]
      return {
        id: x.product.id,
        name: x.product.name,
        slug: x.product.slug,
        basePrice: decimalToNumber(x.product.basePrice),
        material: x.product.material,
        purity: x.product.purity,
        primaryImage: primary?.url ?? null,
        averageRating: x.averageRating,
        reviewCount: x.reviewCount,
        isActive: x.product.isActive,
        isFeatured: x.product.isFeatured,
        category: x.product.category,
      }
    })

    return res.json({
      success: true,
      data,
      meta: { total, page: safePage, limit, totalPages },
    })
  } catch (err) {
    return next(err)
  }
}

async function getProductBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug)

    const product = await prisma.product.findUnique({
      where: { slug, isActive: true },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' } },
        variants: {
          where: { isActive: true },
          select: {
            id: true,
            sku: true,
            size: true,
            metalColor: true,
            stoneType: true,
            price: true,
            comparePrice: true,
            stockQty: true,
            lowStockThreshold: true,
            isActive: true,
          },
        },
      },
    })

    if (!product) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })

    const reviewRows = await prisma.review.findMany({
      where: { isApproved: true, productId: product.id },
      select: { rating: true },
    })
    const reviewCount = reviewRows.length
    const averageRating = reviewCount ? reviewRows.reduce((a, r) => a + Number(r.rating), 0) / reviewCount : 0

    return res.json({
      success: true,
      data: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        basePrice: decimalToNumber(product.basePrice),
        material: product.material,
        purity: product.purity,
        weightGrams: decimalToNumber(product.weightGrams),
        category: product.category,
        images: product.images.map((img) => ({
          id: img.id,
          url: img.url,
          altText: img.altText,
          isPrimary: img.isPrimary,
          sortOrder: img.sortOrder,
        })),
        variants: product.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          size: v.size,
          metalColor: v.metalColor,
          stoneType: v.stoneType,
          price: decimalToNumber(v.price),
          comparePrice: v.comparePrice == null ? null : decimalToNumber(v.comparePrice),
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold,
          isActive: v.isActive,
        })),
        averageRating,
        reviewCount,
      },
    })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listProducts, getProductBySlug }

