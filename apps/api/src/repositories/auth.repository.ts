import { prisma } from '../utils/prisma'

export const findUserByEmail = (email: string) => {
  return prisma.user.findUnique({ where: { email } })
}

export const findUserById = (id: string) => {
  return prisma.user.findUnique({ where: { id } })
}

export const createUser = (name: string, email: string, passwordHash: string) => {
  return prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, createdAt: true },
  })
}
