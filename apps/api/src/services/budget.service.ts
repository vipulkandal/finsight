import { Category } from '@prisma/client'
import AppError from '../utils/AppError'
import {
  findBudgets,
  findBudgetById,
  upsertBudget,
  deleteBudget,
  findBudgetUtilization,
} from '../repositories/budget.repository'

export const getBudgets = (userId: string, month: Date) =>
  findBudgets(userId, month)

export const getBudgetById = async (id: string, userId: string) => {
  const budget = await findBudgetById(id, userId)
  if (!budget) throw new AppError('Budget not found', 404)
  return budget
}

export const setBudget = (
  userId: string,
  category: Category,
  month: Date,
  monthlyLimit: number
) => upsertBudget(userId, category, month, monthlyLimit)

export const removeBudget = async (id: string, userId: string) => {
  const existing = await findBudgetById(id, userId)
  if (!existing) throw new AppError('Budget not found', 404)
  await deleteBudget(id, userId)
}

export const getBudgetUtilization = (userId: string, month: Date) =>
  findBudgetUtilization(userId, month)
