const axios = require('axios')

const client = axios.create({
  baseURL: 'https://eva-bloom.onrender.com/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

async function main() {
  console.log('Testing checkout flow on production Render backend...')

  // 1. Register a new test user
  const email = `test_${Date.now()}@test.com`
  const password = 'Password123'
  console.log(`Registering test user with email: ${email}...`)
  
  let token
  try {
    const regRes = await client.post('/auth/register', {
      email,
      password,
      fullName: 'Test User'
    })
    console.log('Registration success!')
    // Registration might log in and return token or we login
    token = regRes.data.data?.token
  } catch (err) {
    console.error('Registration failed:', err.response?.data || err.message)
    return
  }

  if (!token) {
    console.log('No token in registration, logging in...')
    try {
      const loginRes = await client.post('/auth/login', {
        email,
        password
      })
      token = loginRes.data.data?.token
    } catch (err) {
      console.error('Login failed:', err.response?.data || err.message)
      return
    }
  }

  console.log('Token acquired:', token)
  client.defaults.headers.common['Authorization'] = `Bearer ${token}`

  // 2. Create Shipping Address
  console.log('Creating shipping address...')
  let addressId
  try {
    const addrRes = await client.post('/users/addresses', {
      label: 'Home',
      fullName: 'Test User',
      phone: '9999999999',
      line1: '123 Test Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001'
    })
    addressId = addrRes.data.data.id
    console.log('Address created successfully! ID:', addressId)
  } catch (err) {
    console.error('Failed to create address:', err.response?.data || err.message)
    return
  }

  // 3. Add a product to cart
  console.log('Fetching products to find an active variant...')
  let variantId
  try {
    const prodRes = await client.get('/products')
    const products = prodRes.data.data
    // Find first product and fetch detail to get variant
    const firstProd = products[0]
    console.log('Selected product:', firstProd.name, 'Slug:', firstProd.slug)
    
    const detailRes = await client.get(`/products/${firstProd.slug}`)
    const variants = detailRes.data.data.variants
    variantId = variants[0].id
    console.log('Selected variant ID:', variantId)
  } catch (err) {
    console.error('Failed to get products:', err.response?.data || err.message)
    return
  }

  console.log('Adding variant to cart...')
  try {
    await client.post('/cart', {
      variantId,
      quantity: 1
    })
    console.log('Added to cart successfully!')
  } catch (err) {
    console.error('Failed to add to cart:', err.response?.data || err.message)
    return
  }

  // 4. Create Order
  console.log('Attempting to create order (POST /orders)...')
  try {
    const orderRes = await client.post('/orders', {
      addressId,
      paymentMethod: 'RAZORPAY',
      couponCode: null
    })
    console.log('Order created successfully!', orderRes.data)
  } catch (err) {
    console.error('🔥 Order creation failed!')
    console.error('Status:', err.response?.status)
    console.error('Headers:', err.response?.headers)
    console.error('Response data:', JSON.stringify(err.response?.data, null, 2))
  }
}

main().catch(console.error)
