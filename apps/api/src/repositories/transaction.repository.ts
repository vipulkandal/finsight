import { Category, TransactionType } from '@prisma/client'
import { prisma } from '../utils/prisma'

export interface TransactionFilters {
  type?: TransactionType
  category?: Category
  startDate?: Date
  endDate?: Date
  cursor?: string
  limit?: number
}

export const findTransactions = async (userId: string, filters: TransactionFilters) => {
  const limit = filters.limit ?? 20

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      ...(filters.type && { type: filters.type }),
      ...(filters.category && { category: filters.category }),
      ...(filters.startDate || filters.endDate
        ? {
            date: {
              ...(filters.startDate && { gte: filters.startDate }),
              ...(filters.endDate && { lte: filters.endDate }),
            },
          }
        : {}),
    },
    orderBy: { date: 'desc' },
    take: limit + 1, // fetch one extra to know if there's a next page
    ...(filters.cursor && {
      cursor: { id: filters.cursor },
      skip: 1, // skip the cursor item itself
    }),
  })

  const hasNextPage = transactions.length > limit
  const items = hasNextPage ? transactions.slice(0, limit) : transactions
  const nextCursor = hasNextPage ? items[items.length - 1].id : null

  return { items, nextCursor, hasNextPage }
}

export const findTransactionById = (id: string, userId: string) => {
  return prisma.transaction.findFirst({ where: { id, userId } })
}

export const createTransaction = (userId: string, data: {
  amount: number
  type: TransactionType
  category: Category
  date: Date
  merchant?: string
  notes?: string
  tags?: string[]
}) => {
  return prisma.transaction.create({
    data: { userId, ...data },
  })
}

export const updateTransaction = (id: string, userId: string, data: {
  amount?: number
  type?: TransactionType
  category?: Category
  date?: Date
  merchant?: string
  notes?: string
  tags?: string[]
}) => {
  return prisma.transaction.updateMany({
    where: { id, userId }, // userId check = ownership guard
    data,
  })
}

export const deleteTransaction = (id: string, userId: string) => {
  return prisma.transaction.deleteMany({
    where: { id, userId }, // userId check = ownership guard
  })
}
