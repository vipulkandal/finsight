'use client'

import { useGetMonthlySummaryQuery, useGetMonthlyTrendQuery, useGetCategoryBreakdownQuery, useGetAnomaliesQuery } from '@/lib/api/analyticsApi'
import { StatCard, Card } from '@/components/ui/Card'
import TrendChart from '@/components/charts/TrendChart'
import CategoryPieChart from '@/components/charts/CategoryPieChart'
import { formatCurrency } from '@/lib/utils'
import { AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  const now = new Date()
  const { data: summary, isLoading: sumLoading } = useGetMonthlySummaryQuery({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  })
  const { data: trend, isLoading: trendLoading } = useGetMonthlyTrendQuery()
  const { data: categories, isLoading: catLoading } = useGetCategoryBreakdownQuery({})
  const { data: anomalies } = useGetAnomaliesQuery()

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>

      {/* Summary stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {sumLoading ? (
          <div className="col-span-3 h-24 animate-pulse rounded-xl bg-gray-100" />
        ) : (
          <>
            <StatCard label="Income this month" value={formatCurrency(summary?.data.income ?? 0)} color="green" />
            <StatCard label="Expenses this month" value={formatCurrency(summary?.data.expense ?? 0)} color="red" />
            <StatCard
              label="Net savings"
              value={formatCurrency(summary?.data.net ?? 0)}
              color={(summary?.data.net ?? 0) >= 0 ? 'indigo' : 'red'}
            />
          </>
        )}
      </div>

      {/* Anomaly alerts */}
      {anomalies?.data && anomalies.data.length > 0 && (
        <Card title="Spending Alerts">
          <div className="space-y-2">
            {anomalies.data.map(a => (
              <div key={a.category} className="flex items-center gap-3 rounded-lg bg-amber-50 px-4 py-3">
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                <p className="text-sm text-amber-800">
                  <strong>{a.category}</strong> is {a.percentageIncrease.toFixed(0)}% above your 3-month average
                  ({formatCurrency(a.currentMonth)} vs avg {formatCurrency(a.avgLast3Months)})
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Income vs Expenses — Last 12 Months">
          {trendLoading ? (
            <div className="h-64 animate-pulse rounded-lg bg-gray-100" />
          ) : (
            <TrendChart data={trend?.data ?? []} />
          )}
        </Card>

        <Card title="Spending by Category — This Month">
          {catLoading ? (
            <div className="h-64 animate-pulse rounded-lg bg-gray-100" />
          ) : (
            <CategoryPieChart data={categories?.data ?? []} />
          )}
        </Card>
      </div>
    </div>
  )
}
