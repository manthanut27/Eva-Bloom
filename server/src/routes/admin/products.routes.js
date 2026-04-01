const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { validate } = require('../../middleware/validate.middleware')
const {
  createProductSchema,
  updateProductSchema,
  variantCreateSchema,
  variantUpdateSchema,
} = require('../../validators/product.validator')
const {
  listAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  softDeleteProduct,
  addVariant,
  updateVariant,
} = require('../../controllers/admin/products.controller')

const router = express.Router()

// GET /api/admin/products
router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listAdminProducts)
router.get('/:id', requireAuth, requireRole('ADMIN', 'STAFF'), getAdminProductById)

// Product CRUD
router.post('/', requireAuth, requireRole('ADMIN'), validate(createProductSchema), createProduct)
router.patch('/:id', requireAuth, requireRole('ADMIN'), validate(updateProductSchema), updateProduct)
router.delete('/:id', requireAuth, requireRole('ADMIN'), softDeleteProduct)

// Variant management
router.post('/:id/variants', requireAuth, requireRole('ADMIN'), validate(variantCreateSchema), addVariant)
router.patch('/:id/variants/:vid', requireAuth, requireRole('ADMIN'), validate(variantUpdateSchema), updateVariant)

module.exports = router

