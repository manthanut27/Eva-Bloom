const { z } = require('zod')

const createReviewSchema = z.object({
  productId: z.string().uuid(),
  orderId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().min(1).max(180).optional().nullable(),
  body: z.string().max(4000).optional().nullable(),
  photoUrls: z.array(z.string().url()).max(3).optional(),
})

module.exports = { createReviewSchema }

