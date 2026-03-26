const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { createAddressSchema, updateAddressSchema } = require('../validators/address.validator')
const { listAddresses, createAddress, updateAddress, deleteAddress } = require('../controllers/addresses.controller')

const router = express.Router()

router.get('/', requireAuth, requireRole('CUSTOMER'), listAddresses)
router.post('/', requireAuth, requireRole('CUSTOMER'), validate(createAddressSchema), createAddress)
router.patch('/:id', requireAuth, requireRole('CUSTOMER'), validate(updateAddressSchema), updateAddress)
router.delete('/:id', requireAuth, requireRole('CUSTOMER'), deleteAddress)

module.exports = router

