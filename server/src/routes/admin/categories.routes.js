const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { validate } = require('../../middleware/validate.middleware')
const { createCategorySchema, updateCategorySchema } = require('../../validators/category.validator')
const {
  listCategories,
  createCategory,
  updateCategory,
  softDeleteCategory,
} = require('../../controllers/admin/categories.controller')

const router = express.Router()

// GET/POST/PATCH/DELETE /api/admin/categories
router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listCategories)
router.post('/', requireAuth, requireRole('ADMIN'), validate(createCategorySchema), createCategory)
router.patch('/:id', requireAuth, requireRole('ADMIN'), validate(updateCategorySchema), updateCategory)
router.delete('/:id', requireAuth, requireRole('ADMIN'), softDeleteCategory)

module.exports = router

