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
    update: { sortOrder: 1 },
    create: {
      name: 'Rings',
      slug: 'rings',
      description: 'Stacking bands, signets, and solitaire rings for daily wear.',
      sortOrder: 1,
    },
  })

  const necklaces = await prisma.category.upsert({
    where: { slug: 'necklaces' },
    update: { sortOrder: 2 },
    create: {
      name: 'Necklaces',
      slug: 'necklaces',
      description: 'Fine chains, pendants, and short chokers.',
      sortOrder: 2,
    },
  })

  const earrings = await prisma.category.upsert({
    where: { slug: 'earrings' },
    update: { sortOrder: 3 },
    create: {
      name: 'Earrings',
      slug: 'earrings',
      description: 'Lightweight hoops, studs, and drop earrings.',
      sortOrder: 3,
    },
  })

  const bracelets = await prisma.category.upsert({
    where: { slug: 'bracelets' },
    update: { sortOrder: 4 },
    create: {
      name: 'Bracelets',
      slug: 'bracelets',
      description: 'Link bracelets, flat chains, and open cuffs.',
      sortOrder: 4,
    },
  })

  const anklets = await prisma.category.upsert({
    where: { slug: 'anklets' },
    update: { sortOrder: 5 },
    create: {
      name: 'Anklets',
      slug: 'anklets',
      description: 'Water-resistant chains and beaded anklets.',
      sortOrder: 5,
    },
  })

  const sets = await prisma.category.upsert({
    where: { slug: 'sets' },
    update: { sortOrder: 6 },
    create: {
      name: 'Sets',
      slug: 'sets',
      description: 'Matched necklace and earring pairings.',
      sortOrder: 6,
    },
  })

  console.log('✅ Categories seeded (6)')

  // ── Helper: create product + variants + image (idempotent) ──────
  async function createProduct({
    slug,
    name,
    description,
    categoryId,
    material,
    purity,
    basePrice,
    isFeatured = false,
    imageUrl,
    variants,
  }) {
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

  // ── Products (20 across 6 categories, all prices < ₹2,000) ──────

  // RINGS (4)
  await createProduct({
    slug: 'celestia-solitaire-ring',
    name: 'Celestia Solitaire Ring',
    description:
      'A 5mm cubic zirconia set in a low four-prong basket on a slim 1.8mm band. Sits flush next to a plain wedding band.',
    categoryId: rings.id,
    material: 'Gold Vermeil',
    purity: '18KT',
    basePrice: 1499,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'CEL-YG-6', metalColor: 'Yellow Gold', size: '6', stoneType: 'Cubic Zirconia', price: 1499, comparePrice: 1799, stockQty: 8, isActive: true },
      { sku: 'CEL-YG-7', metalColor: 'Yellow Gold', size: '7', stoneType: 'Cubic Zirconia', price: 1499, comparePrice: 1799, stockQty: 12, isActive: true },
      { sku: 'CEL-YG-8', metalColor: 'Yellow Gold', size: '8', stoneType: 'Cubic Zirconia', price: 1549, comparePrice: 1849, stockQty: 6, isActive: true },
    ],
  })

  await createProduct({
    slug: 'lumiere-stack-ring',
    name: 'Lumiere Stack Ring',
    description:
      'A 1.5mm band with fine beaded milgrain along the edges. Light enough to wear two or three on one finger.',
    categoryId: rings.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 899,
    imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'LUM-YG-6', metalColor: 'Yellow Gold', size: '6', stoneType: 'None', price: 899, stockQty: 14, isActive: true },
      { sku: 'LUM-YG-7', metalColor: 'Yellow Gold', size: '7', stoneType: 'None', price: 899, stockQty: 16, isActive: true },
      { sku: 'LUM-RG-6', metalColor: 'Rose Gold', size: '6', stoneType: 'None', price: 949, stockQty: 10, isActive: true },
      { sku: 'LUM-RG-7', metalColor: 'Rose Gold', size: '7', stoneType: 'None', price: 949, stockQty: 11, isActive: true },
    ],
  })

  await createProduct({
    slug: 'signet-oval-ring',
    name: 'Oval Signet Ring',
    description:
      'Brushed oval face with a smooth tapered shank. Comfortable for pinky or index finger wear.',
    categoryId: rings.id,
    material: 'Brass',
    purity: '18KT Plated',
    basePrice: 1150,
    imageUrl: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'SIG-YG-6', metalColor: 'Yellow Gold', size: '6', stoneType: 'None', price: 1150, stockQty: 9, isActive: true },
      { sku: 'SIG-YG-7', metalColor: 'Yellow Gold', size: '7', stoneType: 'None', price: 1150, stockQty: 13, isActive: true },
      { sku: 'SIG-YG-8', metalColor: 'Yellow Gold', size: '8', stoneType: 'None', price: 1150, stockQty: 7, isActive: true },
    ],
  })

  await createProduct({
    slug: 'twisted-rope-band',
    name: 'Twisted Rope Band',
    description:
      'Two fine wires twisted into a tight rope profile that catches light without snagging on knitwear.',
    categoryId: rings.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 699,
    imageUrl: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'ROP-SV-6', metalColor: 'Silver', size: '6', stoneType: 'None', price: 699, stockQty: 18, isActive: true },
      { sku: 'ROP-SV-7', metalColor: 'Silver', size: '7', stoneType: 'None', price: 699, stockQty: 20, isActive: true },
      { sku: 'ROP-YG-7', metalColor: 'Yellow Gold', size: '7', stoneType: 'None', price: 749, stockQty: 15, isActive: true },
    ],
  })

  // NECKLACES (4)
  await createProduct({
    slug: 'luna-pendant-necklace',
    name: 'Luna Crescent Pendant',
    description:
      'A small crescent charm dotted with micro pavé stones on a 16-inch cable chain with a 2-inch extender.',
    categoryId: necklaces.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 1299,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'LUN-YG-16', metalColor: 'Yellow Gold', size: '16"', stoneType: 'Cubic Zirconia', price: 1299, stockQty: 15, isActive: true },
      { sku: 'LUN-SV-16', metalColor: 'Silver', size: '16"', stoneType: 'Cubic Zirconia', price: 1299, stockQty: 12, isActive: true },
      { sku: 'LUN-RG-16', metalColor: 'Rose Gold', size: '16"', stoneType: 'Cubic Zirconia', price: 1349, stockQty: 10, isActive: true },
    ],
  })

  await createProduct({
    slug: 'hera-tennis-choker',
    name: 'Hera Crystal Choker',
    description:
      'A collar-length line of 3mm bezel-set crystals that lies flat against the collarbone without flipping.',
    categoryId: necklaces.id,
    material: 'Brass',
    purity: '18KT Plated',
    basePrice: 1750,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'HER-YG-15', metalColor: 'Yellow Gold', size: '15"', stoneType: 'Crystal', price: 1750, comparePrice: 1950, stockQty: 6, isActive: true },
      { sku: 'HER-SV-15', metalColor: 'Silver', size: '15"', stoneType: 'Crystal', price: 1799, comparePrice: 1950, stockQty: 5, isActive: true },
    ],
  })

  await createProduct({
    slug: 'barley-chain-necklace',
    name: 'Barley Chain Necklace',
    description:
      'A medium-weight Figaro link chain in waterproof PVD-coated steel. Holds up to daily showers and gym sessions.',
    categoryId: necklaces.id,
    material: 'Stainless Steel',
    purity: '18KT PVD',
    basePrice: 999,
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'BAR-YG-18', metalColor: 'Yellow Gold', size: '18"', stoneType: 'None', price: 999, stockQty: 22, isActive: true },
      { sku: 'BAR-YG-20', metalColor: 'Yellow Gold', size: '20"', stoneType: 'None', price: 1099, stockQty: 16, isActive: true },
    ],
  })

  await createProduct({
    slug: 'freshwater-pearl-drop',
    name: 'Single Pearl Necklace',
    description:
      'One natural freshwater pearl suspended from a fine box chain. Each pearl varies slightly in shape and luster.',
    categoryId: necklaces.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 1390,
    imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'PRL-SV-16', metalColor: 'Silver', size: '16"', stoneType: 'Freshwater Pearl', price: 1390, stockQty: 11, isActive: true },
      { sku: 'PRL-YG-16', metalColor: 'Yellow Gold', size: '16"', stoneType: 'Freshwater Pearl', price: 1450, stockQty: 9, isActive: true },
    ],
  })

  // EARRINGS (4)
  await createProduct({
    slug: 'stella-drop-earrings',
    name: 'Stella Pear Drops',
    description:
      'Pear-cut drop stones hanging from short pavé huggies with hinged click-top backs.',
    categoryId: earrings.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 1450,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'STE-YG', metalColor: 'Yellow Gold', size: 'One Size', stoneType: 'Cubic Zirconia', price: 1450, stockQty: 9, isActive: true },
      { sku: 'STE-SV', metalColor: 'Silver', size: 'One Size', stoneType: 'Cubic Zirconia', price: 1450, stockQty: 7, isActive: true },
    ],
  })

  await createProduct({
    slug: 'nova-stud-earrings',
    name: 'Nova Solitaire Studs',
    description:
      '4mm round stones in six-prong settings with butterfly backs. Easy to sleep in or pair with second-piercing hoops.',
    categoryId: earrings.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 799,
    imageUrl: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'NOV-SV', metalColor: 'Silver', size: '4mm', stoneType: 'Cubic Zirconia', price: 799, stockQty: 25, isActive: true },
      { sku: 'NOV-YG', metalColor: 'Yellow Gold', size: '4mm', stoneType: 'Cubic Zirconia', price: 849, stockQty: 20, isActive: true },
    ],
  })

  await createProduct({
    slug: 'everyday-huggie-hoops',
    name: 'Thick Huggie Hoops',
    description:
      'Hollow-core 4mm wide hoops that feel weightless on the lobe. Snap-latch closure clicks shut securely.',
    categoryId: earrings.id,
    material: 'Brass',
    purity: '18KT Plated',
    basePrice: 649,
    imageUrl: 'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'HUG-YG-12', metalColor: 'Yellow Gold', size: '12mm', stoneType: 'None', price: 649, stockQty: 24, isActive: true },
      { sku: 'HUG-YG-15', metalColor: 'Yellow Gold', size: '15mm', stoneType: 'None', price: 699, stockQty: 19, isActive: true },
      { sku: 'HUG-RG-12', metalColor: 'Rose Gold', size: '12mm', stoneType: 'None', price: 649, stockQty: 15, isActive: true },
    ],
  })

  await createProduct({
    slug: 'baroque-pearl-hoops',
    name: 'Baroque Pearl Hoops',
    description:
      'Textured gold-plated sleepers with removable freshwater pearl drops so you can wear the hoops plain.',
    categoryId: earrings.id,
    material: 'Brass',
    purity: '18KT Plated',
    basePrice: 1199,
    imageUrl: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'BPH-YG', metalColor: 'Yellow Gold', size: '16mm', stoneType: 'Freshwater Pearl', price: 1199, comparePrice: 1499, stockQty: 14, isActive: true },
    ],
  })

  // BRACELETS (3)
  await createProduct({
    slug: 'blossom-charm-bracelet',
    name: 'Blossom Charm Bracelet',
    description:
      'A fine cable bracelet centered with a four-petal flower charm. Finished with a lobster clasp and sizing rings.',
    categoryId: bracelets.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 1099,
    imageUrl: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'BLO-YG', metalColor: 'Yellow Gold', size: '7"', stoneType: 'Cubic Zirconia', price: 1099, stockQty: 14, isActive: true },
      { sku: 'BLO-RG', metalColor: 'Rose Gold', size: '7"', stoneType: 'Cubic Zirconia', price: 1099, stockQty: 11, isActive: true },
    ],
  })

  await createProduct({
    slug: 'herringbone-wrist-chain',
    name: 'Flat Herringbone Bracelet',
    description:
      'A 3mm snake-flat chain that drapes smoothly around the wrist in a continuous liquid sheen.',
    categoryId: bracelets.id,
    material: 'Stainless Steel',
    purity: '18KT PVD',
    basePrice: 949,
    imageUrl: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'HRB-YG-65', metalColor: 'Yellow Gold', size: '6.5"', stoneType: 'None', price: 949, stockQty: 18, isActive: true },
      { sku: 'HRB-YG-75', metalColor: 'Yellow Gold', size: '7.5"', stoneType: 'None', price: 999, stockQty: 14, isActive: true },
    ],
  })

  await createProduct({
    slug: 'open-cuff-bangle',
    name: 'Hammered Open Cuff',
    description:
      'Hand-textured brass cuff with rounded ends. Gently squeezes to fit most wrist sizes.',
    categoryId: bracelets.id,
    material: 'Brass',
    purity: '18KT Plated',
    basePrice: 1590,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'CUF-YG', metalColor: 'Yellow Gold', size: 'Adjustable', stoneType: 'None', price: 1590, stockQty: 10, isActive: true },
      { sku: 'CUF-SV', metalColor: 'Silver', size: 'Adjustable', stoneType: 'None', price: 1590, stockQty: 8, isActive: true },
    ],
  })

  // ANKLETS (3)
  await createProduct({
    slug: 'beaded-satellite-anklet',
    name: 'Satellite Bead Anklet',
    description:
      'Tiny spaced beads along a tarnish-free steel chain. Built for beach trips and everyday sandals.',
    categoryId: anklets.id,
    material: 'Stainless Steel',
    purity: '18KT PVD',
    basePrice: 499,
    imageUrl: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'SAT-YG-95', metalColor: 'Yellow Gold', size: '9.5"', stoneType: 'None', price: 499, stockQty: 30, isActive: true },
      { sku: 'SAT-SV-95', metalColor: 'Silver', size: '9.5"', stoneType: 'None', price: 499, stockQty: 26, isActive: true },
    ],
  })

  await createProduct({
    slug: 'double-link-anklet',
    name: 'Double Link Anklet',
    description:
      'Two fine sterling silver chains joined at a single spring-ring clasp for a pre-layered look.',
    categoryId: anklets.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 749,
    imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'DBL-SV-10', metalColor: 'Silver', size: '10"', stoneType: 'None', price: 749, stockQty: 16, isActive: true },
      { sku: 'DBL-YG-10', metalColor: 'Yellow Gold', size: '10"', stoneType: 'None', price: 799, stockQty: 14, isActive: true },
    ],
  })

  await createProduct({
    slug: 'shell-charm-anklet',
    name: 'Cowrie Charm Anklet',
    description:
      'A single cast cowrie shell charm on a curb chain with an adjustable extension.',
    categoryId: anklets.id,
    material: 'Brass',
    purity: '18KT Plated',
    basePrice: 599,
    imageUrl: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'SHL-YG-95', metalColor: 'Yellow Gold', size: '9.5"', stoneType: 'None', price: 599, stockQty: 21, isActive: true },
    ],
  })

  // SETS (2)
  await createProduct({
    slug: 'petal-stud-pendant-set',
    name: 'Petal Stud & Pendant Set',
    description:
      'Matching four-stone flower studs and a 16-inch pendant necklace boxed together for gifting.',
    categoryId: sets.id,
    material: 'Sterling Silver',
    purity: '925',
    basePrice: 1850,
    isFeatured: true,
    imageUrl: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'SET-PTL-YG', metalColor: 'Yellow Gold', size: '16"', stoneType: 'Cubic Zirconia', price: 1850, comparePrice: 1950, stockQty: 10, isActive: true },
      { sku: 'SET-PTL-RG', metalColor: 'Rose Gold', size: '16"', stoneType: 'Cubic Zirconia', price: 1850, comparePrice: 1950, stockQty: 8, isActive: true },
    ],
  })

  await createProduct({
    slug: 'layered-chain-duo',
    name: 'Layered Chain Duo',
    description:
      'A 16-inch herringbone choker and an 18-inch curb chain paired so they sit cleanly without tangling.',
    categoryId: sets.id,
    material: 'Stainless Steel',
    purity: '18KT PVD',
    basePrice: 1650,
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    variants: [
      { sku: 'SET-LYR-YG', metalColor: 'Yellow Gold', size: '16" + 18"', stoneType: 'None', price: 1650, comparePrice: 1899, stockQty: 12, isActive: true },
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
