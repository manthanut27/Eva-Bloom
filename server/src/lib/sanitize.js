const sanitizeHtml = require('sanitize-html')

function sanitizeText(input) {
  // Strip any HTML tags/attributes to prevent stored XSS.
  // Keep it consistent across all controllers.
  return sanitizeHtml(input ?? '', { allowedTags: [], allowedAttributes: {} }).trim()
}

module.exports = { sanitizeText }

