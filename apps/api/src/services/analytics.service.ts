import redis from '../utils/redis'
import * as repo from '../repositories/analytics.repository'

const CACHE_TTL = 3600 // 1 hour in seconds

// Generic cache helper — checks Redis first, runs query if miss, stores result
const withCache = async <T>(key: string, fetcher: () => Promise<T>): Promise<T> => {
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached) as T

  const data = await fetcher()
  await redis.setex(key, CACHE_TTL, JSON.stringify(data))
  return data
}

export const getMonthlySummary = (userId: string, year: number, month: number) =>
  withCache(
    `analytics:${userId}:summary:${year}-${month}`,
    () => repo.getMonthlySummary(userId, year, month)
  )

export const getMonthlyTrend = (userId: string) =>
  withCache(
    `analytics:${userId}:trend`,
    () => repo.getMonthlyTrend(userId)
  )

export const getCategoryBreakdown = (userId: string, startDate: Date, endDate: Date) =>
  withCache(
    `analytics:${userId}:categories:${startDate.toISOString()}:${endDate.toISOString()}`,
    () => repo.getCategoryBreakdown(userId, startDate, endDate)
  )

export const getAnomalies = (userId: string) =>
  withCache(
    `analytics:${userId}:anomalies`,
    () => repo.getAnomalies(userId)
  )
