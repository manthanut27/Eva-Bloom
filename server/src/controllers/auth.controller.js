const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const sanitizeHtml = require('sanitize-html')
const prisma = require('../config/db')

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev'

function sanitizeText(input) {
  // Strip any HTML tags/attributes to prevent stored XSS.
  return sanitizeHtml(input ?? '', { allowedTags: [], allowedAttributes: {} }).trim()
}

async function register(req, res, next) {
  try {
    const { email, password, fullName, phone } = req.body

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ success: false, error: { message: 'Email already in use' } })
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName: sanitizeText(fullName),
        phone: phone ? sanitizeText(phone) : null,
        role: 'CUSTOMER',
      }
    })

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' })

    res.status(201).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
        token
      }
    })
  } catch (err) {
    next(err)
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !user.passwordHash) {
      return res.status(401).json({ success: false, error: { message: 'Invalid email or password' } })
    }

    // Verify the password hash
    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({ success: false, error: { message: 'Invalid email or password' } })
    }

    if (user.isBanned) {
      return res.status(403).json({ success: false, error: { message: 'Account is banned' } })
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' })

    res.status(200).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
        token
      }
    })
  } catch (err) {
    next(err)
  }
}

module.exports = { register, login }
