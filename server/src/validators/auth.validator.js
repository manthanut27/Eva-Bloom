const { z } = require('zod')

// Payload sent by the frontend right after Supabase login.
// Note: Authorization header contains the Supabase JWT (not validated here).
const syncAuthSchema = z.object({
  fullName: z.string().min(1).max(120),
  phone: z.string().min(6).max(30).optional(),
})

module.exports = { syncAuthSchema }

