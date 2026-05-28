const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  try {
    // We just want to check if Prisma client validates the decrement in updateMany
    // We don't even need to execute it, we can just look at the type definitions or try to call it
    // calling it with a non-existent ID so it doesn't actually update anything if it succeeds,
    // or let's see if it throws a validation error before hitting the database.
    await prisma.productVariant.updateMany({
      where: { id: 'non-existent' },
      data: { stockQty: { decrement: 1 } }
    })
  } catch (e) {
    console.error('Error thrown:', e.message)
    console.error('Stack:', e.stack)
  } finally {
    await prisma.$disconnect()
  }
}

main()
