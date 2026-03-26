const { z } = require('zod')

const imageSchema = z.object({
  url: z.string().url(),
  altText: z.string().max(300).optional().nullable(),
  sortOrder: z.coerce.number().int().nonnegative().optional().default(0),
  isPrimary: z.boolean().optional().default(false),
})

const variantCreateSchema = z.object({
  sku: z.string().min(1).max(80),
  size: z.string().max(80).optional().nullable(),
  metalColor: z.string().max(80).optional().nullable(),
  stoneType: z.string().max(80).optional().nullable(),
  price: z.coerce.number().nonnegative(),
  comparePrice: z.coerce.number().nonnegative().optional().nullable(),
  stockQty: z.coerce.number().int().nonnegative().optional().default(0),
  lowStockThreshold: z.coerce.number().int().nonnegative().optional().default(5),
  isActive: z.boolean().optional().default(true),
})

const variantUpdateSchema = variantCreateSchema.partial().extend({
  // sku is immutable in many systems; but we allow updating if provided.
  sku: variantCreateSchema.shape.sku.optional(),
})

const productBaseFields = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(1).max(180),
  slug: z.string().min(1).max(220),
  description: z.string().max(8000).optional().nullable(),

  basePrice: z.coerce.number().nonnegative(),
  material: z.string().max(120).optional().nullable(),
  purity: z.string().max(120).optional().nullable(),
  weightGrams: z.coerce.number().nonnegative().optional().nullable(),

  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),

  metaTitle: z.string().max(200).optional().nullable(),
  metaDescription: z.string().max(4000).optional().nullable(),
})

const createProductSchema = productBaseFields.extend({
  images: z.array(imageSchema).max(20).optional(),
  variants: z.array(variantCreateSchema).max(200).optional(),
})

const updateProductSchema = productBaseFields.partial().extend({
  images: z.array(imageSchema).max(20).optional(),
  // variants are managed via dedicated endpoints
})

module.exports = {
  createProductSchema,
  updateProductSchema,
  variantCreateSchema,
  variantUpdateSchema,
  imageSchema,
}

