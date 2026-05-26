import { Request, Response } from 'express'
import { Category } from '@prisma/client'
import asyncHandler from '../utils/asyncHandler'
import AppError from '../utils/AppError'
import * as budgetService from '../services/budget.service'

// Parse ?month=2025-05 (or default to current month)
const parseMonth = (raw: string | undefined): Date => {
  if (!raw) return new Date()
  const d = new Date(`${raw}-01`)
  if (isNaN(d.getTime())) throw new AppError('Invalid month format — use YYYY-MM', 400)
  return d
}

export const getBudgetsHandler = asyncHandler(async (req: Request, res: Response) => {
  const month = parseMonth(req.query.month as string | undefined)
  const data = await budgetService.getBudgets(req.userId, month)
  res.json({ status: 'success', data })
})

export const getBudgetByIdHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await budgetService.getBudgetById(String(req.params.id), req.userId)
  res.json({ status: 'success', data })
})

export const setBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const { category, month, monthlyLimit } = req.body

  if (!category || !month || monthlyLimit === undefined) {
    throw new AppError('category, month, and monthlyLimit are required', 400)
  }
  if (!Object.values(Category).includes(category)) {
    throw new AppError(`Invalid category: ${category}`, 400)
  }
  if (typeof monthlyLimit !== 'number' || monthlyLimit <= 0) {
    throw new AppError('monthlyLimit must be a positive number', 400)
  }

  const data = await budgetService.setBudget(
    req.userId,
    category as Category,
    parseMonth(month),
    monthlyLimit
  )
  res.status(201).json({ status: 'success', data })
})

export const deleteBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  await budgetService.removeBudget(String(req.params.id), req.userId)
  res.json({ status: 'success', message: 'Budget deleted' })
})

export const getBudgetUtilizationHandler = asyncHandler(async (req: Request, res: Response) => {
  const month = parseMonth(req.query.month as string | undefined)
  const data = await budgetService.getBudgetUtilization(req.userId, month)
  res.json({ status: 'success', data })
})
