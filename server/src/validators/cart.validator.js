const { z } = require('zod')

const upsertCartItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
  engravingText: z.string().max(200).optional().nullable(),
})

const patchCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1),
})

module.exports = {
  upsertCartItemSchema,
  patchCartItemSchema,
}

