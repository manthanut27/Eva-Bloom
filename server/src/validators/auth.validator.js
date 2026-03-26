const { z } = require('zod')

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(1).max(120),
  phone: z.string().min(6).max(30).optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required'),
})

module.exports = { registerSchema, loginSchema }
