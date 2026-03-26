const { z } = require('zod')

const addWishlistSchema = z.object({
  productId: z.string().uuid(),
})

module.exports = { addWishlistSchema }

