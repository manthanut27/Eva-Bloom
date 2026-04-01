const { z } = require('zod')

const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  phone: z.string().max(20).optional().nullable(),
  email: z.string().email('Invalid email address').optional(),
})

module.exports = { updateProfileSchema }
