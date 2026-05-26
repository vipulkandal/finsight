import { Request, Response } from 'express'
import * as authService from '../services/auth.service'
import asyncHandler from '../utils/asyncHandler'

export const registerHandler = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ status: 'error', message: 'name, email, and password are required' })
  }

  const result = await authService.register(name, email, password)
  res.status(201).json({ status: 'success', data: result })
})

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'email and password are required' })
  }

  const result = await authService.login(email, password)
  res.status(200).json({ status: 'success', data: result })
})

export const refreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body
  if (!refreshToken) {
    return res.status(400).json({ status: 'error', message: 'refreshToken is required' })
  }

  const result = await authService.refresh(refreshToken)
  res.status(200).json({ status: 'success', data: result })
})

export const logoutHandler = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(req.userId)
  res.status(200).json({ status: 'success', message: 'Logged out' })
})
