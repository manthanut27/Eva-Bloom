const Razorpay = require('razorpay')

const keyId = process.env.RAZORPAY_KEY_ID
const keySecret = process.env.RAZORPAY_KEY_SECRET

console.log('⚡ [Razorpay] Booting Razorpay service...')
if (keyId && keySecret) {
  console.log('✅ [Razorpay] Credentials present')
} else {
  console.warn(`❌ [Razorpay] Missing credentials. ID: ${keyId ? 'PRESENT' : 'MISSING'}, Secret: ${keySecret ? 'PRESENT' : 'MISSING'}`)
}

const razorpay = new Razorpay({
  key_id:     keyId,
  key_secret: keySecret,
})
module.exports = razorpay
