const express = require('express')
const { validate } = require('../middleware/validate.middleware')
const { registerSchema, loginSchema } = require('../validators/auth.validator')
const { register, login, googleAuth, logout, forgotPassword, resetPassword, changePassword } = require('../controllers/auth.controller')
const { requireAuth } = require('../middleware/auth.middleware')

const router = express.Router()

// POST /api/auth/register
router.post('/register', validate(registerSchema), register)

// POST /api/auth/login
router.post('/login', validate(loginSchema), login)

// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPassword)

// POST /api/auth/reset-password
router.post('/reset-password', resetPassword)

// PATCH /api/auth/password
router.patch('/password', requireAuth, changePassword)

// POST /api/auth/google  — exchange Supabase OAuth token for our custom JWT
router.post('/google', googleAuth)

// POST /api/auth/logout  — clears the HttpOnly cookie and invalidates session
router.post('/logout', requireAuth, logout)

// GET /api/auth/me  — validate current session and return user (used on page refresh)
router.get('/me', requireAuth, (req, res) => {
  const { id, email, fullName, role, avatarUrl, isVerified } = req.user
  res.json({ success: true, data: { user: { id, email, fullName, role, avatarUrl, isVerified } } })
})

module.exports = router
