const rateLimit = require('express-rate-limit')

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 10,                    // 10 attempts max
  message: { success:false, error:{ code:'TOO_MANY_REQUESTS', message:'Too many attempts. Try in 15 min.' } }
})

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 100,
  message: { success:false, error:{ code:'TOO_MANY_REQUESTS', message:'Too many requests.' } }
})

module.exports = { authLimiter, apiLimiter }
