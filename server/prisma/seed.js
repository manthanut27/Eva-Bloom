/**
 * Eva Bloom — Prisma Seed
 * Run: npx prisma db seed
 *       OR
 *       node prisma/seed.js
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Eva Bloom database...')

  // ── Categories ──────────────────────────────────────────────────
  const rings = await prisma.category.upsert({
    where: { slug: 'rings' },
    update: {},
    create: { name: 'Rings', slug: 'rings', description: 'Fine rings crafted in gold and diamonds' },
  })

  const necklaces = await prisma.category.upsert({
    where: { slug: 'necklaces' },
    update: {},
    create: { name: 'Necklaces', slug: 'necklaces', description: 'Delicate necklaces for every occasion' },
  })

  const earrings = await prisma.category.upsert({
    where: { slug: 'earrings' },
    update: {},
    create: { name: 'Earrings', slug: 'earrings', description: 'Statement and everyday earrings' },
  })

  const bracelets = await prisma.category.upsert({
    where: { slug: 'bracelets' },
    update: {},
    create: { name: 'Bracelets', slug: 'bracelets', description: 'Elegant bracelets and bangles' },
  })

  console.log('✅ Categories seeded')

  // ── Helper: create product + variants + image ────────────────────
  async function createProduct({ slug, name, description, categoryId, material, purity, basePrice, isFeatured = false, imageUrl, variants }) {
    const existing = await prisma.product.findUnique({ where: { slug } })
    if (existing) {
      console.log(`  ⏭  Skipping existing: ${name}`)
      return existing
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        categoryId,
        material,
        purity,
        basePrice,
        isActive: true,
        isFeatured,
        images: {
          create: [{ url: imageUrl, altText: name, isPrimary: true, sortOrder: 0 }],
        },
        variants: {
          create: variants,
        },
      },
    })

    console.log(`  ✅ Created: ${name}`)
    return product
  }

  // ── Products ─────────────────────────────────────────────────────

  // RINGS
  await createProduct({
    slug: 'aurelia-diamond-ring',
    name: 'Aurelia Diamond Ring',
    description: 'A masterclass in restraint. The Aurelia features a continuous sweep of pavé diamonds, culminating in a brilliant-cut center stone. Crafted to be worn standalone or stacked.',
    categoryId: rings.id,
    material: 'Gold',
    purity: '18KT',
    basePrice: 85000,
    isFeatured: true,
    imageUrl: 'https://www.ornatejewels.com/cdn/shop/files/RJR05041RG_3.jpg?v=1772773296&width=900',
    variants: [
      { sku: 'AUR-YG-6', metalColor: '18KT Yellow Gold', size: '6', price: 85000, stockQty: 5, isActive: true },
      { sku: 'AUR-YG-7', metalColor: '18KT Yellow Gold', size: '7', price: 85000, stockQty: 8, isActive: true },
      { sku: 'AUR-YG-8', metalColor: '18KT Yellow Gold', size: '8', price: 85000, stockQty: 3, isActive: true },
      { sku: 'AUR-WG-6', metalColor: '18KT White Gold', size: '6', price: 88000, stockQty: 4, isActive: true },
      { sku: 'AUR-WG-7', metalColor: '18KT White Gold', size: '7', price: 88000, stockQty: 6, isActive: true },
      { sku: 'AUR-RG-7', metalColor: '18KT Rose Gold', size: '7', price: 87000, stockQty: 5, isActive: true },
    ],
  })

  await createProduct({
    slug: 'celestia-solitaire-ring',
    name: 'Celestia Solitaire Ring',
    description: 'A timeless solitaire with a round brilliant diamond set in a four-prong cathedral mount. The quintessential engagement ring.',
    categoryId: rings.id,
    material: 'Platinum',
    purity: '950 PT',
    basePrice: 145000,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'CEL-PT-6', metalColor: 'Platinum', size: '6', price: 145000, comparePrice: 160000, stockQty: 3, isActive: true },
      { sku: 'CEL-PT-7', metalColor: 'Platinum', size: '7', price: 145000, comparePrice: 160000, stockQty: 5, isActive: true },
      { sku: 'CEL-PT-8', metalColor: 'Platinum', size: '8', price: 148000, comparePrice: 162000, stockQty: 2, isActive: true },
    ],
  })

  await createProduct({
    slug: 'lumiere-stack-ring',
    name: 'Lumière Stack Ring',
    description: 'Designed to be worn as a set of three or alone. Each band features hand-engraved milgrain detailing on a polished 18kt band.',
    categoryId: rings.id,
    material: 'Gold',
    purity: '18KT',
    basePrice: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'LUM-YG-6', metalColor: '18KT Yellow Gold', size: '6', price: 22000, stockQty: 10, isActive: true },
      { sku: 'LUM-YG-7', metalColor: '18KT Yellow Gold', size: '7', price: 22000, stockQty: 12, isActive: true },
      { sku: 'LUM-RG-6', metalColor: '18KT Rose Gold', size: '6', price: 22000, stockQty: 8, isActive: true },
      { sku: 'LUM-RG-7', metalColor: '18KT Rose Gold', size: '7', price: 22000, stockQty: 9, isActive: true },
    ],
  })

  // NECKLACES
  await createProduct({
    slug: 'luna-pendant-necklace',
    name: 'Luna Pendant Necklace',
    description: 'A crescent moon pendant set with single brilliant diamonds, suspended on a gossamer 16" chain. Minimalism at its finest.',
    categoryId: necklaces.id,
    material: 'Gold',
    purity: '18KT',
    basePrice: 38000,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'LUN-YG', metalColor: '18KT Yellow Gold', price: 38000, stockQty: 15, isActive: true },
      { sku: 'LUN-WG', metalColor: '18KT White Gold', price: 40000, stockQty: 10, isActive: true },
      { sku: 'LUN-RG', metalColor: '18KT Rose Gold', price: 39000, stockQty: 12, isActive: true },
    ],
  })

  await createProduct({
    slug: 'hera-diamond-necklace',
    name: 'Hera Diamond Necklace',
    description: 'A graduated diamond rivière necklace with 15 round brilliant stones. Worn layered or alone, it commands every room.',
    categoryId: necklaces.id,
    material: 'Gold',
    purity: '18KT',
    basePrice: 220000,
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'HER-YG', metalColor: '18KT Yellow Gold', price: 220000, comparePrice: 245000, stockQty: 2, isActive: true },
      { sku: 'HER-WG', metalColor: '18KT White Gold', price: 235000, comparePrice: 260000, stockQty: 3, isActive: true },
    ],
  })

  // EARRINGS
  await createProduct({
    slug: 'stella-drop-earrings',
    name: 'Stella Drop Earrings',
    description: 'Elongated drop earrings featuring a pear-shaped diamond suspended from a pavé-set arc. Effortlessly elegant.',
    categoryId: earrings.id,
    material: 'Gold',
    purity: '18KT',
    basePrice: 62000,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'STE-YG', metalColor: '18KT Yellow Gold', price: 62000, stockQty: 7, isActive: true },
      { sku: 'STE-WG', metalColor: '18KT White Gold', price: 65000, stockQty: 5, isActive: true },
    ],
  })

  await createProduct({
    slug: 'nova-stud-earrings',
    name: 'Nova Stud Earrings',
    description: 'A classic round brilliant diamond set in a six-prong platinum head. The perfect everyday luxury.',
    categoryId: earrings.id,
    material: 'Platinum',
    purity: '950 PT',
    basePrice: 48000,
    imageUrl: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'NOV-PT', metalColor: 'Platinum', price: 48000, stockQty: 20, isActive: true },
    ],
  })

  // BRACELETS
  await createProduct({
    slug: 'aurora-tennis-bracelet',
    name: 'Aurora Tennis Bracelet',
    description: 'Forty round brilliant diamonds channel-set in a continuous line on an 18kt gold bracelet. The crown jewel of any collection.',
    categoryId: bracelets.id,
    material: 'Gold',
    purity: '18KT',
    basePrice: 185000,
    isFeatured: true,
    imageUrl: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRM5QUd-ArX-cTq6G9FmqC80P4pSqQeeRsyim0cIHCULath4medjowuwlYMC7kAdvL1TWu0pJMxC4HBwgwA8OS-NF-TQEz7eFkPodk1g2l1bTlX7PFHCTcTTQ',
    variants: [
      { sku: 'AUR-TEN-YG', metalColor: '18KT Yellow Gold', price: 185000, comparePrice: 200000, stockQty: 3, isActive: true },
      { sku: 'AUR-TEN-WG', metalColor: '18KT White Gold', price: 192000, comparePrice: 210000, stockQty: 4, isActive: true },
    ],
  })

  await createProduct({
    slug: 'blossom-charm-bracelet',
    name: 'Blossom Charm Bracelet',
    description: 'A delicate cable-link bracelet adorned with a single pavé-set flower charm. Add charms as your story grows.',
    categoryId: bracelets.id,
    material: 'Gold',
    purity: '18KT',
    basePrice: 28000,
    imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'BLO-YG', metalColor: '18KT Yellow Gold', price: 28000, stockQty: 14, isActive: true },
      { sku: 'BLO-RG', metalColor: '18KT Rose Gold', price: 28000, stockQty: 11, isActive: true },
    ],
  })

  console.log('\n✨ Seeding complete! Products in database:')
  const count = await prisma.product.count()
  console.log(`   ${count} products`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
