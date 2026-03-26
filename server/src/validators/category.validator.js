const { z } = require('zod')

const createCategorySchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(160),
  description: z.string().max(4000).optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().nonnegative().optional(),
  parentId: z.string().optional().nullable(),
})

const updateCategorySchema = createCategorySchema.partial().extend({
  parentId: z.string().optional().nullable(),
})

module.exports = {
  createCategorySchema,
  updateCategorySchema,
}

