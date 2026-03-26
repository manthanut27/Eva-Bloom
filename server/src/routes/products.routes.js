const express = require('express')
const { listProducts, getProductBySlug } = require('../controllers/public/products.controller')

const router = express.Router()

// Public product catalog
router.get('/', listProducts)
router.get('/:slug', getProductBySlug)

module.exports = router

