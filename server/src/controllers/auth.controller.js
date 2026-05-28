const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const sanitizeHtml = require('sanitize-html')
const crypto = require('crypto')
const prisma = require('../config/db')
const supabaseAdmin = require('../config/supabase')
const { sendPasswordResetEmail, sendWelcomeEmail } = require('../services/email.service')

const JWT_SECRET = process.env.JWT_SECRET || 
  (process.env.NODE_ENV === 'development' ? 'dev-only-secret' : (() => { throw new Error('JWT_SECRET environment variable is required in production') })());

// Cookie options — HttpOnly means JS cannot read it (XSS protection)
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  path: '/',
}

function issueToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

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

    const token = issueToken(user)
    // Set HttpOnly cookie + also return token in body for mobile/API clients
    res.cookie('auth_token', token, COOKIE_OPTIONS)

    sendWelcomeEmail({ toEmail: user.email, fullName: user.fullName }).catch(err =>
      console.error('[Welcome Email] Failed to send welcome email:', err.message)
    )

    res.status(201).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
        token,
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

    const token = issueToken(user)
    res.cookie('auth_token', token, COOKIE_OPTIONS)
    res.status(200).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
        token,
      }
    })
  } catch (err) {
    next(err)
  }
}

async function googleAuth(req, res, next) {
  try {
    console.log('=== GOOGLE AUTH DEBUG ===')
    console.log('Body keys:', Object.keys(req.body))
    console.log('supabaseToken exists:', !!req.body.supabaseToken)
    console.log('Token preview:', req.body.supabaseToken?.substring(0, 20))

    const { supabaseToken } = req.body
    console.log('Received token:', supabaseToken ? 'exists' : 'missing')
    if (!supabaseToken) {
      console.log('ERROR: No token in request body')
      return res.status(400).json({ success: false, error: { code: 'NO_TOKEN', message: 'No supabase token received' } })
    }

    // Verify the token with Supabase admin SDK
    const { data: { user: sbUser }, error } = await supabaseAdmin.auth.getUser(supabaseToken)
    console.log('Supabase verify - user:', sbUser?.email)
    console.log('Supabase verify - error:', error?.message)
    console.log('Supabase verify result:', { user: !!sbUser, error })
    if (error || !sbUser) {
      return res.status(401).json({ success: false, error: { code: 'INVALID_SUPABASE_TOKEN', message: 'Invalid Supabase token' } })
    }

    const email = sbUser.email
    const fullName = sbUser.user_metadata?.full_name || sbUser.user_metadata?.name || email.split('@')[0]
    const avatarUrl = sbUser.user_metadata?.avatar_url || null
    const supabaseUid = sbUser.id

    // Upsert user: create if new, update supabase fields if existing
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        supabaseUid,
        avatarUrl,
        isVerified: true,
        // Only set fullName if it wasn't already set by the user
        ...(fullName && { fullName: sanitizeText(fullName) }),
      },
      create: {
        email,
        fullName: sanitizeText(fullName),
        avatarUrl,
        supabaseUid,
        isVerified: true,
        role: 'CUSTOMER',
      },
    })

    if (user.isBanned) {
      return res.status(403).json({ success: false, error: { message: 'Account is banned' } })
    }

    const token = issueToken(user)
    res.cookie('auth_token', token, COOKIE_OPTIONS)
    res.status(200).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
        token,
      },
    })
  } catch (err) {
    next(err)
  }
}

function logout(req, res) {
  res.clearCookie('auth_token', { ...COOKIE_OPTIONS, maxAge: 0 })
  res.json({ success: true, data: { message: 'Logged out' } })
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body
    if (!email) {
      return res.status(400).json({ success: false, error: { message: 'Email is required' } })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      // Return a success response anyway to prevent email enumeration (security best practice)
      return res.json({ success: true, data: { message: 'If the email exists, a reset link has been sent.' } })
    }

    // Generate a 64-character token
    const rawToken = crypto.randomBytes(32).toString('hex')
    // Hash it for DB storage
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
    // Token expires in 1 hour
    const expires = new Date(Date.now() + 60 * 60 * 1000)

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: tokenHash,
        resetPasswordExpires: expires
      }
    })

    // Use FRONTEND_URL (same var used for CORS) — avoids the CLIENT_URL vs FRONTEND_URL split
    const clientUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173'
    await sendPasswordResetEmail({
      toEmail: user.email,
      resetToken: rawToken, // Send the unhashed token to the user
      clientUrl
    })

    return res.json({ success: true, data: { message: 'If the email exists, a reset link has been sent.' } })
  } catch (err) {
    next(err)
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, error: { message: 'Token and new password required' } })
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: { message: 'Password must be at least 8 characters' } })
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

    // Find user with this token and a valid expiry
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: tokenHash,
        resetPasswordExpires: { gt: new Date() }
      }
    })

    if (!user) {
      return res.status(400).json({ success: false, error: { message: 'Token is invalid or has expired' } })
    }

    const salt = await bcrypt.genSalt(10)
    const newPasswordHash = await bcrypt.hash(newPassword, salt)

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newPasswordHash,
        resetPasswordToken: null,
        resetPasswordExpires: null
      }
    })

    return res.json({ success: true, data: { message: 'Password has been updated' } })
  } catch (err) {
    next(err)
  }
}

async function changePassword(req, res, next) {
  try {
    const userId = req.user.id
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: { message: 'Current and new password required' } })
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: { message: 'Password must be at least 8 characters' } })
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user || !user.passwordHash) {
      return res.status(400).json({ success: false, error: { message: 'Invalid user or password not set' } })
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!isMatch) {
      return res.status(400).json({ success: false, error: { message: 'Incorrect current password' } })
    }

    const salt = await bcrypt.genSalt(10)
    const newPasswordHash = await bcrypt.hash(newPassword, salt)

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newPasswordHash }
    })

    return res.json({ success: true, data: { message: 'Password updated successfully' } })
  } catch (err) {
    next(err)
  }
}

module.exports = { register, login, googleAuth, logout, forgotPassword, resetPassword, changePassword }
