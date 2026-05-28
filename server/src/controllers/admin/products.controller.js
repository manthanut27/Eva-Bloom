const prisma = require('../../config/db')
const { createAuditLog } = require('../../services/audit.service')
const { sanitizeText } = require('../../lib/sanitize')
const { invalidateCatalog, invalidateProductDetail, invalidateProduct } = require('../../services/cache.service')

function decimalToNumber(value) {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (typeof value === 'object' && typeof value.toNumber === 'function') return value.toNumber()
  return Number(value)
}

async function listAdminProducts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page ?? '1', 10))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit ?? '20', 10)))

    // Keeping this endpoint intentionally simple for now.
    const products = await prisma.product.findMany({
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { where: { isPrimary: true }, take: 1, select: { url: true } },
        variants: { where: { isActive: true }, select: { stockQty: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    const computed = products.map((p) => {
      const variantsCount = p.variants.length
      const totalStock = p.variants.reduce((a, v) => a + Number(v.stockQty), 0)
      const primaryImage = p.images?.[0]?.url ?? null
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        category: p.category,
        basePrice: decimalToNumber(p.basePrice),
        isActive: p.isActive,
        isFeatured: p.isFeatured,
        primaryImage,
        variantsCount,
        totalStock,
      }
    })

    const total = computed.length
    const totalPages = Math.ceil(total / limit) || 1
    const safePage = Math.min(page, totalPages)
    const slice = computed.slice((safePage - 1) * limit, safePage * limit)

    return res.json({
      success: true,
      data: slice,
      meta: { total, page: safePage, limit, totalPages },
    })
  } catch (err) {
    return next(err)
  }
}

async function getAdminProductById(req, res, next) {
  try {
    const id = req.params.id

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' } },
        variants: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!product) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })

    return res.json({
      success: true,
      data: {
        ...product,
        basePrice: decimalToNumber(product.basePrice),
        weightGrams: decimalToNumber(product.weightGrams),
        variants: product.variants.map((v) => ({
          ...v,
          price: decimalToNumber(v.price),
          comparePrice: decimalToNumber(v.comparePrice),
        })),
      },
    })
  } catch (err) {
    return next(err)
  }
}

async function createProduct(req, res, next) {
  try {
    const {
      categoryId,
      name,
      slug,
      description,
      basePrice,
      material,
      purity,
      weightGrams,
      isActive,
      isFeatured,
      metaTitle,
      metaDescription,
      images,
      variants,
    } = req.body

    const created = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          categoryId,
          name: sanitizeText(name),
          slug: sanitizeText(slug),
          description: description == null ? null : sanitizeText(description),
          basePrice,
          material: material == null ? null : sanitizeText(material),
          purity: purity == null ? null : sanitizeText(purity),
          weightGrams: weightGrams == null ? null : weightGrams,
          isActive: isActive ?? true,
          isFeatured: isFeatured ?? false,
          metaTitle: metaTitle == null ? null : sanitizeText(metaTitle),
          metaDescription: metaDescription == null ? null : sanitizeText(metaDescription),
        },
      })

      if (variants?.length) {
        // Ensure only numeric fields are passed; Prisma will convert to Decimal where needed.
        await tx.productVariant.createMany({
          data: variants.map((v) => ({
            productId: product.id,
            sku: sanitizeText(v.sku),
            size: v.size == null ? null : sanitizeText(v.size),
            metalColor: v.metalColor == null ? null : sanitizeText(v.metalColor),
            stoneType: v.stoneType == null ? null : sanitizeText(v.stoneType),
            price: v.price,
            comparePrice: v.comparePrice == null ? null : v.comparePrice,
            stockQty: v.stockQty ?? 0,
            lowStockThreshold: v.lowStockThreshold ?? 5,
            isActive: v.isActive ?? true,
          })),
        })
      }

      if (images?.length) {
        // If multiple are marked primary, keep only the first as primary.
        let primaryPicked = false
        await tx.productImage.createMany({
          data: images.map((img) => {
            const wantPrimary = Boolean(img.isPrimary)
            const isPrimary = !primaryPicked && wantPrimary
            if (isPrimary) primaryPicked = true
            return {
              productId: product.id,
              url: img.url,
              altText: img.altText == null ? null : sanitizeText(img.altText),
              sortOrder: img.sortOrder ?? 0,
              isPrimary,
            }
          }),
        })
      }

      return product
    })

    await createAuditLog({
      adminId: req.user.id,
      action: 'product.create',
      entityType: 'product',
      entityId: created.id,
      diff: { after: created },
      ipAddress: req.ip,
    })

    // Invalidate cache
    await invalidateCatalog()

    return res.status(201).json({ success: true, data: created })
  } catch (err) {
    return next(err)
  }
}

async function updateProduct(req, res, next) {
  try {
    const id = req.params.id
    const {
      categoryId,
      name,
      slug,
      description,
      basePrice,
      material,
      purity,
      weightGrams,
      isActive,
      isFeatured,
      metaTitle,
      metaDescription,
      images,
    } = req.body

    const beforeUpdate = await prisma.product.findUnique({ where: { id } })

    const updated = await prisma.$transaction(async (tx) => {
      const product = await tx.product.update({
        where: { id },
        data: {
          categoryId: categoryId == null ? undefined : categoryId,
          name: name == null ? undefined : sanitizeText(name),
          slug: slug == null ? undefined : sanitizeText(slug),
          description: description === undefined ? undefined : (description == null ? null : sanitizeText(description)),
          basePrice: basePrice == null ? undefined : basePrice,
          material: material === undefined ? undefined : (material == null ? null : sanitizeText(material)),
          purity: purity === undefined ? undefined : (purity == null ? null : sanitizeText(purity)),
          weightGrams: weightGrams === undefined ? undefined : (weightGrams == null ? null : weightGrams),
          isActive: isActive === undefined ? undefined : isActive,
          isFeatured: isFeatured === undefined ? undefined : isFeatured,
          metaTitle: metaTitle === undefined ? undefined : (metaTitle == null ? null : sanitizeText(metaTitle)),
          metaDescription: metaDescription === undefined ? undefined : (metaDescription == null ? null : sanitizeText(metaDescription)),
        },
      })

      if (images) {
        let primaryPicked = false
        await tx.productImage.deleteMany({ where: { productId: id } })
        await tx.productImage.createMany({
          data: images.map((img) => {
            const wantPrimary = Boolean(img.isPrimary)
            const isPrimary = !primaryPicked && wantPrimary
            if (isPrimary) primaryPicked = true
            return {
              productId: id,
              url: img.url,
              altText: img.altText == null ? null : sanitizeText(img.altText),
              sortOrder: img.sortOrder ?? 0,
              isPrimary,
            }
          }),
        })
      }

      return product
    })

    await createAuditLog({
      adminId: req.user.id,
      action: 'product.update',
      entityType: 'product',
      entityId: updated.id,
      diff: { before: beforeUpdate, after: updated },
      ipAddress: req.ip,
    })

    // Invalidate caches
    await invalidateProduct(beforeUpdate.slug)
    if (updated.slug !== beforeUpdate.slug) {
      await invalidateProductDetail(updated.slug)
    }

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

async function softDeleteProduct(req, res, next) {
  try {
    const id = req.params.id
    const beforeDelete = await prisma.product.findUnique({ where: { id } })

    const updated = await prisma.$transaction(async (tx) => {
      await tx.productVariant.updateMany({ where: { productId: id }, data: { isActive: false } })
      return tx.product.update({ where: { id }, data: { isActive: false } })
    })

    await createAuditLog({
      adminId: req.user.id,
      action: 'product.delete',
      entityType: 'product',
      entityId: updated.id,
      diff: { before: beforeDelete, after: updated },
      ipAddress: req.ip,
    })

    // Invalidate caches
    await invalidateProduct(beforeDelete.slug)

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

async function addVariant(req, res, next) {
  try {
    const productId = req.params.id
    const {
      sku,
      size,
      metalColor,
      stoneType,
      price,
      comparePrice,
      stockQty,
      lowStockThreshold,
      isActive,
    } = req.body

    const created = await prisma.productVariant.create({
      data: {
        productId,
        sku: sanitizeText(sku),
        size: size == null ? null : sanitizeText(size),
        metalColor: metalColor == null ? null : sanitizeText(metalColor),
        stoneType: stoneType == null ? null : sanitizeText(stoneType),
        price,
        comparePrice: comparePrice == null ? null : comparePrice,
        stockQty: stockQty ?? 0,
        lowStockThreshold: lowStockThreshold ?? 5,
        isActive: isActive ?? true,
      },
    })

    // Invalidate caches
    const p = await prisma.product.findUnique({ where: { id: productId }, select: { slug: true } })
    if (p) {
      await invalidateProduct(p.slug)
    } else {
      await invalidateCatalog()
    }

    return res.status(201).json({ success: true, data: created })
  } catch (err) {
    return next(err)
  }
}

async function updateVariant(req, res, next) {
  try {
    const productId = req.params.id
    const vid = req.params.vid
    const { sku, size, metalColor, stoneType, price, comparePrice, stockQty, lowStockThreshold, isActive } = req.body

    const updated = await prisma.productVariant.updateMany({
      where: { id: vid, productId },
      data: {
        sku: sku == null ? undefined : sanitizeText(sku),
        size: size === undefined ? undefined : (size == null ? null : sanitizeText(size)),
        metalColor: metalColor === undefined ? undefined : (metalColor == null ? null : sanitizeText(metalColor)),
        stoneType: stoneType === undefined ? undefined : (stoneType == null ? null : sanitizeText(stoneType)),
        price: price === undefined ? undefined : price,
        comparePrice: comparePrice === undefined ? undefined : (comparePrice == null ? null : comparePrice),
        stockQty: stockQty === undefined ? undefined : stockQty,
        lowStockThreshold: lowStockThreshold === undefined ? undefined : lowStockThreshold,
        isActive: isActive === undefined ? undefined : isActive,
      },
    })

    if (updated.count === 0) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })
    }

    // Re-fetch for consistent response.
    const variant = await prisma.productVariant.findUnique({ where: { id: vid } })

    // Invalidate caches
    const p = await prisma.product.findUnique({ where: { id: productId }, select: { slug: true } })
    if (p) {
      await invalidateProduct(p.slug)
    } else {
      await invalidateCatalog()
    }

    return res.json({ success: true, data: variant })
  } catch (err) {
    return next(err)
  }
}

module.exports = {
  listAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  softDeleteProduct,
  addVariant,
  updateVariant,
}

