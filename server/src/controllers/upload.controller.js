const prisma = require('../config/db')
const supabase = require('../config/supabase')
const { v4: uuidv4 } = require('uuid')

function getExtFromMime(mime) {
  if (mime === 'image/jpeg') return 'jpg'
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  return null
}

async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Missing file' },
      })
    }

    const { mimetype, size, originalname, buffer } = req.file
    const maxBytes = 5 * 1024 * 1024

    if (!mimetype?.startsWith('image/')) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'File must be an image' },
      })
    }

    if (size > maxBytes) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Image size must be <= 5MB' },
      })
    }

    const ext = getExtFromMime(mimetype)
    if (!ext) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Only JPG/PNG/WebP images are allowed' },
      })
    }

    // Unique filename for Supabase storage.
    const filename = `${uuidv4()}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('products')
      .upload(filename, buffer, { contentType: mimetype })

    if (uploadErr) throw uploadErr

    const { data } = supabase.storage.from('products').getPublicUrl(filename)

    return res.json({ success: true, data: { url: data.publicUrl } })
  } catch (err) {
    return next(err)
  }
}

module.exports = { uploadImage }

