import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt'
import AppError from '../utils/AppError'

// Extend Express Request type so req.userId is available in controllers
declare global {
  namespace Express {
    interface Request {
      userId: string
    }
  }
}

const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No token provided', 401))
  }

  const token = authHeader.split(' ')[1]
  const payload = verifyAccessToken(token)
  req.userId = payload.userId
  next()
}

export default authenticate
