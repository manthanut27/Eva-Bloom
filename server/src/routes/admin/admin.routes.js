const express = require('express')
const categoriesRoutes = require('./categories.routes')
const productsRoutes = require('./products.routes')

const router = express.Router()

router.use('/categories', categoriesRoutes)
router.use('/products', productsRoutes)

module.exports = router

