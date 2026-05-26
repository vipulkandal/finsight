import { Category, TransactionType } from '@prisma/client'
import AppError from '../utils/AppError'
import redis from '../utils/redis'
import {
  findTransactions,
  findTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  TransactionFilters,
} from '../repositories/transaction.repository'

// Invalidate all analytics cache for a user when their data changes
const invalidateUserCache = async (userId: string) => {
  const keys = await redis.keys(`analytics:${userId}:*`)
  if (keys.length > 0) await redis.del(...keys)
}

export const getTransactions = (userId: string, filters: TransactionFilters) => {
  return findTransactions(userId, filters)
}

export const getTransactionById = async (id: string, userId: string) => {
  const transaction = await findTransactionById(id, userId)
  if (!transaction) throw new AppError('Transaction not found', 404)
  return transaction
}

export const addTransaction = async (userId: string, data: {
  amount: number
  type: TransactionType
  category: Category
  date: Date
  merchant?: string
  notes?: string
  tags?: string[]
}) => {
  const transaction = await createTransaction(userId, data)
  await invalidateUserCache(userId)
  return transaction
}

export const editTransaction = async (id: string, userId: string, data: {
  amount?: number
  type?: TransactionType
  category?: Category
  date?: Date
  merchant?: string
  notes?: string
  tags?: string[]
}) => {
  const existing = await findTransactionById(id, userId)
  if (!existing) throw new AppError('Transaction not found', 404)

  await updateTransaction(id, userId, data)
  await invalidateUserCache(userId)

  return findTransactionById(id, userId)
}

export const removeTransaction = async (id: string, userId: string) => {
  const existing = await findTransactionById(id, userId)
  if (!existing) throw new AppError('Transaction not found', 404)

  await deleteTransaction(id, userId)
  await invalidateUserCache(userId)
}
