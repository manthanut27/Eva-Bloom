const express = require('express')
const multer = require('multer')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { uploadImage } = require('../controllers/upload.controller')

const router = express.Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
})

// POST /api/upload/image (ADMIN)
router.post('/image', requireAuth, requireRole('ADMIN'), upload.single('file'), uploadImage)

module.exports = router

