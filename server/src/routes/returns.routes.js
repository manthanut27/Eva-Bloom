const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { createReturnSchema } = require('../validators/return.validator')
const { createReturn, listReturns } = require('../controllers/returns.controller')

const router = express.Router()

router.post('/', requireAuth, requireRole('CUSTOMER'), validate(createReturnSchema), createReturn)
router.get('/', requireAuth, requireRole('CUSTOMER'), listReturns)

module.exports = router

