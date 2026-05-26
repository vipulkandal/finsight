import { prisma } from '../utils/prisma'

export const getMonthlySummary = async (userId: string, year: number, month: number) => {
  // DATE_TRUNC rounds a timestamp down to the start of the given unit
  // We use it to filter to a specific month without worrying about exact times
  const result = await prisma.$queryRaw<{ type: string; total: number }[]>`
    SELECT
      type,
      CAST(SUM(amount) AS FLOAT) AS total
    FROM "Transaction"
    WHERE "userId" = ${userId}
      AND DATE_TRUNC('month', date) = DATE_TRUNC('month', MAKE_DATE(${year}, ${month}, 1))
    GROUP BY type
  `
  const income = result.find(r => r.type === 'INCOME')?.total ?? 0
  const expense = result.find(r => r.type === 'EXPENSE')?.total ?? 0
  return { income, expense, net: income - expense }
}

// Monthly trend for the last 12 months — one row per month
export const getMonthlyTrend = async (userId: string) => {
  return prisma.$queryRaw<{ month: Date; income: number; expense: number }[]>`
    SELECT
      DATE_TRUNC('month', date) AS month,
      CAST(SUM(CASE WHEN type = 'INCOME'  THEN amount ELSE 0 END) AS FLOAT) AS income,
      CAST(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END) AS FLOAT) AS expense
    FROM "Transaction"
    WHERE "userId" = ${userId}
      AND date >= NOW() - INTERVAL '12 months'
    GROUP BY DATE_TRUNC('month', date)
    ORDER BY month ASC
  `
}

// Spending per category (expenses only)
export const getCategoryBreakdown = async (
  userId: string,
  startDate: Date,
  endDate: Date
) => {
  return prisma.$queryRaw<{ category: string; total: number; count: number }[]>`
    SELECT
      category,
      CAST(SUM(amount) AS FLOAT) AS total,
      COUNT(*)::INT AS count
    FROM "Transaction"
    WHERE "userId" = ${userId}
      AND type = 'EXPENSE'
      AND date BETWEEN ${startDate} AND ${endDate}
    GROUP BY category
    ORDER BY total DESC
  `
}

// Anomaly detection: categories where current month spend is 30%+ above the user's 3-month average
export const getAnomalies = async (userId: string) => {
  return prisma.$queryRaw<{
    category: string
    currentMonth: number
    avgLast3Months: number
    percentageIncrease: number
  }[]>`
    WITH monthly_spend AS (
      SELECT
        category,
        DATE_TRUNC('month', date) AS month,
        SUM(amount) AS total
      FROM "Transaction"
      WHERE "userId" = ${userId}
        AND type = 'EXPENSE'
        AND date >= NOW() - INTERVAL '4 months'
      GROUP BY category, DATE_TRUNC('month', date)
    ),
    current_month AS (
      SELECT category, total
      FROM monthly_spend
      WHERE month = DATE_TRUNC('month', NOW())
    ),
    past_avg AS (
      SELECT
        category,
        AVG(total) AS avg_total
      FROM monthly_spend
      WHERE month < DATE_TRUNC('month', NOW())
      GROUP BY category
    )
    SELECT
      c.category,
      CAST(c.total AS FLOAT) AS "currentMonth",
      CAST(p.avg_total AS FLOAT) AS "avgLast3Months",
      CAST(ROUND(((c.total - p.avg_total) / p.avg_total) * 100, 2) AS FLOAT) AS "percentageIncrease"
    FROM current_month c
    JOIN past_avg p ON c.category = p.category
    WHERE c.total > p.avg_total * 1.3
    ORDER BY "percentageIncrease" DESC
  `
}
