const { verifyAndConfirmRazorpayPayment, placeCodOrder, handleRazorpayWebhook } = require('../services/payment.service')

async function verify(req, res, next) {
  try {
    const userId = req.user.id
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body

    const result = await verifyAndConfirmRazorpayPayment({
      userId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    })

    return res.json({ success: true, data: result })
  } catch (err) {
    return next(err)
  }
}

async function cod(req, res, next) {
  try {
    const userId = req.user.id
    const { addressId, couponCode } = req.body

    const result = await placeCodOrder({ userId, addressId, couponCode })

    return res.json({
      success: true,
      data: result,
    })
  } catch (err) {
    return next(err)
  }
}

async function webhook(req, res, next) {
  try {
    // express.raw middleware makes req.body a Buffer.
    const rawBody = req.body
    const signatureHeader = req.headers['x-razorpay-signature']

    const result = await handleRazorpayWebhook({ rawBody, signatureHeader })

    return res.json({ success: true, data: result })
  } catch (err) {
    return next(err)
  }
}

module.exports = { verify, cod, webhook }

