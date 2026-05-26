import { Category } from '@prisma/client'
import { prisma } from '../utils/prisma'

// Normalize any date to the first instant of its month (UTC)
export const toMonthStart = (date: Date): Date =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))

export const findBudgets = (userId: string, month: Date) =>
  prisma.budget.findMany({
    where: { userId, month: toMonthStart(month) },
    orderBy: { category: 'asc' },
  })

export const findBudgetById = (id: string, userId: string) =>
  prisma.budget.findFirst({ where: { id, userId } })

// Upsert: create or update the limit for a given category+month
export const upsertBudget = (
  userId: string,
  category: Category,
  month: Date,
  monthlyLimit: number
) =>
  prisma.budget.upsert({
    where: { userId_category_month: { userId, category, month: toMonthStart(month) } },
    update: { monthlyLimit },
    create: { userId, category, month: toMonthStart(month), monthlyLimit },
  })

export const deleteBudget = (id: string, userId: string) =>
  prisma.budget.deleteMany({ where: { id, userId } })

// Returns budgets for a month joined with actual spending from transactions
export const findBudgetUtilization = async (userId: string, month: Date) => {
  const monthStart = toMonthStart(month)
  return prisma.$queryRaw<{
    id: string
    category: string
    monthlyLimit: number
    spent: number
    percentage: number
  }[]>`
    SELECT
      b.id,
      b.category,
      CAST(b."monthlyLimit" AS FLOAT) AS "monthlyLimit",
      CAST(COALESCE(SUM(t.amount), 0) AS FLOAT) AS spent,
      CAST(
        ROUND(
          COALESCE(SUM(t.amount), 0) / b."monthlyLimit" * 100,
          2
        )
        AS FLOAT
      ) AS percentage
    FROM "Budget" b
    LEFT JOIN "Transaction" t
      ON t."userId" = b."userId"
      AND t.category = b.category
      AND t.type = 'EXPENSE'
      AND DATE_TRUNC('month', t.date) = ${monthStart}
    WHERE b."userId" = ${userId}
      AND b.month = ${monthStart}
    GROUP BY b.id, b.category, b."monthlyLimit"
    ORDER BY percentage DESC
  `
}
