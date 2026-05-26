import { Request, Response } from 'express'
import asyncHandler from '../utils/asyncHandler'
import AppError from '../utils/AppError'
import * as analyticsService from '../services/analytics.service'

export const getMonthlySummaryHandler = asyncHandler(async (req: Request, res: Response) => {
  const now = new Date()
  const year = parseInt(req.query.year as string) || now.getFullYear()
  const month = parseInt(req.query.month as string) || now.getMonth() + 1

  if (month < 1 || month > 12) throw new AppError('month must be between 1 and 12', 400)

  const data = await analyticsService.getMonthlySummary(req.userId, year, month)
  res.json({ status: 'success', data })
})

export const getMonthlyTrendHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await analyticsService.getMonthlyTrend(req.userId)
  res.json({ status: 'success', data })
})

export const getCategoryBreakdownHandler = asyncHandler(async (req: Request, res: Response) => {
  const now = new Date()

  // Default: start of current month to now
  const startDate = req.query.startDate
    ? new Date(req.query.startDate as string)
    : new Date(now.getFullYear(), now.getMonth(), 1)

  const endDate = req.query.endDate
    ? new Date(req.query.endDate as string)
    : now

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    throw new AppError('Invalid date format', 400)
  }

  const data = await analyticsService.getCategoryBreakdown(req.userId, startDate, endDate)
  res.json({ status: 'success', data })
})

export const getAnomaliesHandler = asyncHandler(async (req: Request, res: Response) => {
  const data = await analyticsService.getAnomalies(req.userId)
  res.json({ status: 'success', data })
})
