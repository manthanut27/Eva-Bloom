const express = require('express')
const { validate } = require('../middleware/validate.middleware')
const { registerSchema, loginSchema } = require('../validators/auth.validator')
const { register, login } = require('../controllers/auth.controller')

const router = express.Router()

// POST /api/auth/register
router.post('/register', validate(registerSchema), register)

// POST /api/auth/login
router.post('/login', validate(loginSchema), login)

module.exports = router
