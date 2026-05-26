import jwt from 'jsonwebtoken'
import AppError from './AppError'

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!

export interface TokenPayload {
  userId: string
}

export const signAccessToken = (userId: string): string => {
  return jwt.sign({ userId }, ACCESS_SECRET, {
    expiresIn: '15m',
  })
}

export const signRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, REFRESH_SECRET, {
    expiresIn: '7d',
  })
}

export const verifyAccessToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, ACCESS_SECRET) as TokenPayload
  } catch {
    throw new AppError('Invalid or expired access token', 401)
  }
}

export const verifyRefreshToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, REFRESH_SECRET) as TokenPayload
  } catch {
    throw new AppError('Invalid or expired refresh token', 401)
  }
}
