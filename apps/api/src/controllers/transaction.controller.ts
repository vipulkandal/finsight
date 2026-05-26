import { Request, Response } from 'express'
import { Category, TransactionType } from '@prisma/client'
import asyncHandler from '../utils/asyncHandler'
import * as transactionService from '../services/transaction.service'

export const getTransactionsHandler = asyncHandler(async (req: Request, res: Response) => {
  const type = req.query.type as TransactionType | undefined
  const category = req.query.category as Category | undefined
  const startDate = req.query.startDate as string | undefined
  const endDate = req.query.endDate as string | undefined
  const cursor = req.query.cursor as string | undefined
  const limit = req.query.limit as string | undefined

  const transactions = await transactionService.getTransactions(req.userId, {
    type,
    category,
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
    cursor,
    limit: limit ? parseInt(limit) : 20,
  })

  res.json({ status: 'success', data: transactions })
})

export const getTransactionByIdHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id)
  const transaction = await transactionService.getTransactionById(id, req.userId)
  res.json({ status: 'success', data: transaction })
})

export const createTransactionHandler = asyncHandler(async (req: Request, res: Response) => {
  const { amount, type, category, date, merchant, notes, tags } = req.body

  if (!amount || !type || !category || !date) {
    return res.status(400).json({
      status: 'error',
      message: 'amount, type, category, and date are required',
    })
  }

  const transaction = await transactionService.addTransaction(req.userId, {
    amount: parseFloat(amount),
    type,
    category,
    date: new Date(date),
    merchant,
    notes,
    tags: tags ?? [],
  })

  res.status(201).json({ status: 'success', data: transaction })
})

export const updateTransactionHandler = asyncHandler(async (req: Request, res: Response) => {
  const { amount, type, category, date, merchant, notes, tags } = req.body
  const id = String(req.params.id)

  const transaction = await transactionService.editTransaction(id, req.userId, {
    ...(amount && { amount: parseFloat(amount) }),
    ...(type && { type }),
    ...(category && { category }),
    ...(date && { date: new Date(date) }),
    ...(merchant !== undefined && { merchant }),
    ...(notes !== undefined && { notes }),
    ...(tags && { tags }),
  })

  res.json({ status: 'success', data: transaction })
})

export const deleteTransactionHandler = asyncHandler(async (req: Request, res: Response) => {
  await transactionService.removeTransaction(String(req.params.id), req.userId)
  res.json({ status: 'success', message: 'Transaction deleted' })
})
