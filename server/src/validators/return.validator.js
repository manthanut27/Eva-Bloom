const { z } = require('zod')

const createReturnSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.string().min(20).max(2000),
})

module.exports = { createReturnSchema }

