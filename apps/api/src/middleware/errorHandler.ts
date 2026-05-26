import { Request, Response, NextFunction } from 'express'
import AppError from '../utils/AppError'

const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    })
  }

  // Unexpected error — don't leak internals to client
  console.error('Unexpected error:', err)
  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong',
  })
}

export default errorHandler
