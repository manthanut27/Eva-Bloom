const { z } = require('zod')

const addressBaseSchema = z.object({
  label: z.string().max(200).optional().nullable(),
  fullName: z.string().min(1).max(120),
  phone: z.string().min(6).max(30),
  line1: z.string().min(1).max(200),
  line2: z.string().max(200).optional().nullable(),
  city: z.string().min(1).max(120),
  state: z.string().min(1).max(120),
  pincode: z.string().min(4).max(12),
  isDefault: z.coerce.boolean().optional(),
})

const createAddressSchema = addressBaseSchema

const updateAddressSchema = addressBaseSchema.partial()
  .extend({
    fullName: z.string().min(1).max(120).optional(),
    phone: z.string().min(6).max(30).optional(),
    line1: z.string().min(1).max(200).optional(),
    city: z.string().min(1).max(120).optional(),
    state: z.string().min(1).max(120).optional(),
    pincode: z.string().min(4).max(12).optional(),
    isDefault: z.coerce.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required' })

module.exports = { createAddressSchema, updateAddressSchema }

