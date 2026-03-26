const prisma = require('../../config/db')
const { sanitizeText } = require('../../lib/sanitize')

async function listCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })

    return res.json({ success: true, data: categories })
  } catch (err) {
    return next(err)
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, slug, description, imageUrl, isActive, sortOrder, parentId } = req.body

    const created = await prisma.category.create({
      data: {
        name: sanitizeText(name),
        slug: sanitizeText(slug),
        description: description == null ? null : sanitizeText(description),
        imageUrl: imageUrl == null ? null : imageUrl,
        isActive: isActive ?? true,
        sortOrder: sortOrder ?? 0,
        parentId: parentId == null ? null : parentId,
      },
    })

    return res.status(201).json({ success: true, data: created })
  } catch (err) {
    return next(err)
  }
}

async function updateCategory(req, res, next) {
  try {
    const id = req.params.id
    const { name, slug, description, imageUrl, isActive, sortOrder, parentId } = req.body

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name == null ? undefined : sanitizeText(name),
        slug: slug == null ? undefined : sanitizeText(slug),
        description: description === undefined ? undefined : (description == null ? null : sanitizeText(description)),
        imageUrl: imageUrl === undefined ? undefined : (imageUrl == null ? null : imageUrl),
        isActive: isActive === undefined ? undefined : isActive,
        sortOrder: sortOrder === undefined ? undefined : sortOrder,
        parentId: parentId === undefined ? undefined : (parentId == null ? null : parentId),
      },
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

async function softDeleteCategory(req, res, next) {
  try {
    const id = req.params.id
    const updated = await prisma.category.update({
      where: { id },
      data: { isActive: false },
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listCategories, createCategory, updateCategory, softDeleteCategory }

