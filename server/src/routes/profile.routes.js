const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { validate } = require('../middleware/validate.middleware')
const { updateProfileSchema } = require('../validators/profile.validator')
const { getMe, updateMe, deleteMe } = require('../controllers/profile.controller')

const router = express.Router()

// All profile routes require authentication
router.use(requireAuth)

// GET  /api/users/me  — fetch current user's profile
router.get('/me', getMe)

// PATCH /api/users/me — update fullName / phone
router.patch('/me', validate(updateProfileSchema), updateMe)

// DELETE /api/users/me — permanently delete account
router.delete('/me', deleteMe)

module.exports = router
