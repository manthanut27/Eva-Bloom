const { z } = require('zod')

const createRazorpayOrderSchema = z.object({
  addressId: z.string().min(1),
  paymentMethod: z.literal('RAZORPAY'),
  couponCode: z.string().min(1).optional().nullable(),
})

const createCodOrderSchema = z.object({
  addressId: z.string().min(1),
  couponCode: z.string().min(1).optional().nullable(),
})

module.exports = { createRazorpayOrderSchema, createCodOrderSchema }

