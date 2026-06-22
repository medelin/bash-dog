import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const adminId = '829242a8-e211-4b6a-befd-f50e8a5d510b'
  const modId = '7ccb13a0-0811-43f3-b76e-abd3c4f85171'

  const admin = await prisma.users.findUnique({
    where: { id: adminId },
    select: { id: true, email: true, name: true, role: true }
  })

  const mod = await prisma.users.findUnique({
    where: { id: modId },
    select: { id: true, email: true, name: true, role: true }
  })

  console.log('Admin:', admin)
  console.log('Moderator:', mod)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
