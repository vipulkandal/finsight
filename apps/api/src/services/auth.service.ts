import bcrypt from 'bcryptjs'
import redis from '../utils/redis'
import AppError from '../utils/AppError'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt'
import {
  findUserByEmail,
  findUserById,
  createUser,
} from '../repositories/auth.repository'

const REFRESH_TOKEN_PREFIX = 'refresh:'

export const register = async (name: string, email: string, password: string) => {
  const existing = await findUserByEmail(email)
  if (existing) throw new AppError('Email already in use', 409)

  // bcrypt cost factor 12 = strong enough, not too slow
  const passwordHash = await bcrypt.hash(password, 12)
  const user = await createUser(name, email, passwordHash)

  const accessToken = signAccessToken(user.id)
  const refreshToken = signRefreshToken(user.id)

  // Store refresh token in Redis — key: "refresh:<userId>", TTL: 7 days
  await redis.setex(`${REFRESH_TOKEN_PREFIX}${user.id}`, 60 * 60 * 24 * 7, refreshToken)

  return { user, accessToken, refreshToken }
}

export const login = async (email: string, password: string) => {
  const user = await findUserByEmail(email)
  if (!user) throw new AppError('Invalid email or password', 401)

  const isMatch = await bcrypt.compare(password, user.passwordHash)
  if (!isMatch) throw new AppError('Invalid email or password', 401)

  const accessToken = signAccessToken(user.id)
  const refreshToken = signRefreshToken(user.id)

  await redis.setex(`${REFRESH_TOKEN_PREFIX}${user.id}`, 60 * 60 * 24 * 7, refreshToken)

  const { passwordHash: _, ...safeUser } = user
  return { user: safeUser, accessToken, refreshToken }
}

export const refresh = async (token: string) => {
  const payload = verifyRefreshToken(token)

  // Check token exists in Redis (not already used or logged out)
  const stored = await redis.get(`${REFRESH_TOKEN_PREFIX}${payload.userId}`)
  if (!stored || stored !== token) {
    throw new AppError('Refresh token is invalid or expired', 401)
  }

  const user = await findUserById(payload.userId)
  if (!user) throw new AppError('User not found', 404)

  // Rotation — delete old token, issue new pair
  const newAccessToken = signAccessToken(user.id)
  const newRefreshToken = signRefreshToken(user.id)

  await redis.setex(`${REFRESH_TOKEN_PREFIX}${user.id}`, 60 * 60 * 24 * 7, newRefreshToken)

  return { accessToken: newAccessToken, refreshToken: newRefreshToken }
}

export const logout = async (userId: string) => {
  await redis.del(`${REFRESH_TOKEN_PREFIX}${userId}`)
}
