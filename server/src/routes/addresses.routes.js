const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { createAddressSchema, updateAddressSchema } = require('../validators/address.validator')
const { listAddresses, createAddress, updateAddress, deleteAddress } = require('../controllers/addresses.controller')

const router = express.Router()

router.get('/', requireAuth, listAddresses)
router.post('/', requireAuth, validate(createAddressSchema), createAddress)
router.patch('/:id', requireAuth, validate(updateAddressSchema), updateAddress)
router.delete('/:id', requireAuth, deleteAddress)

module.exports = router

