const Razorpay = require('razorpay')
console.log('Razorpay class:', Razorpay)
console.log('Type of Razorpay:', typeof Razorpay)
try {
  const rz = new Razorpay({
    key_id: 'test_key',
    key_secret: 'test_secret'
  })
  console.log('Instance created successfully!')
  console.log('Orders api exists:', !!rz.orders)
  console.log('Orders create exists:', !!(rz.orders && rz.orders.create))
} catch (e) {
  console.error('Error creating instance:', e.message)
}
