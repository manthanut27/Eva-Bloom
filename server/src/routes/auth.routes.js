const express = require('express')
const { validate } = require('../middleware/validate.middleware')
const { syncAuthSchema } = require('../validators/auth.validator')
const { syncAuth } = require('../controllers/auth.controller')

const router = express.Router()

// POST /api/auth/sync
router.post('/sync', validate(syncAuthSchema), syncAuth)

module.exports = router

