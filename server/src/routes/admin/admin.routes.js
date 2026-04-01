const express = require('express')
const categoriesRoutes = require('./categories.routes')
const productsRoutes = require('./products.routes')
const ordersRoutes = require('./orders.routes')
const returnsRoutes = require('./returns.routes')
const dashboardRoutes = require('./dashboard.routes')
const couponsRoutes = require('./coupons.routes')
const reviewsRoutes = require('./reviews.routes')
const customersRoutes = require('./customers.routes')
const auditRoutes = require('./audit.routes') // added

const router = require('express').Router()

router.use('/dashboard', dashboardRoutes)
router.use('/categories', categoriesRoutes)
router.use('/products', productsRoutes)
router.use('/orders', ordersRoutes)
router.use('/returns', returnsRoutes)
router.use('/coupons', couponsRoutes)
router.use('/reviews', reviewsRoutes)
router.use('/customers', customersRoutes)
router.use('/audit-logs', auditRoutes) // added

module.exports = router

