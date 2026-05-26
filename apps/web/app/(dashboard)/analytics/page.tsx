'use client'

import { useState } from 'react'
import { useGetMonthlyTrendQuery, useGetCategoryBreakdownQuery, useGetAnomaliesQuery } from '@/lib/api/analyticsApi'
import { Card } from '@/components/ui/Card'
import TrendChart from '@/components/charts/TrendChart'
import CategoryPieChart from '@/components/charts/CategoryPieChart'
import { formatCurrency } from '@/lib/utils'
import { AlertTriangle } from 'lucide-react'

export default function AnalyticsPage() {
  const now = new Date()
  const [startDate] = useState(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0])
  const [endDate] = useState(now.toISOString().split('T')[0])

  const { data: trend, isLoading: trendLoading } = useGetMonthlyTrendQuery()
  const { data: categories, isLoading: catLoading } = useGetCategoryBreakdownQuery({ startDate, endDate })
  const { data: anomalies } = useGetAnomaliesQuery()

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>

      <Card title="Income vs Expenses — Last 12 Months">
        {trendLoading
          ? <div className="h-64 animate-pulse rounded-lg bg-gray-100" />
          : <TrendChart data={trend?.data ?? []} />
        }
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Spending by Category — This Month">
          {catLoading
            ? <div className="h-64 animate-pulse rounded-lg bg-gray-100" />
            : <CategoryPieChart data={categories?.data ?? []} />
          }
        </Card>

        <Card title="Category Breakdown">
          {catLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => <div key={i} className="h-8 animate-pulse rounded bg-gray-100" />)}
            </div>
          ) : (
            <div className="space-y-2">
              {(categories?.data ?? []).map(c => (
                <div key={c.category} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">{c.category}</span>
                  <div className="text-right">
                    <span className="font-semibold text-gray-900">{formatCurrency(c.total)}</span>
                    <span className="ml-2 text-gray-400">({c.count} txns)</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {anomalies?.data && anomalies.data.length > 0 && (
        <Card title="Anomaly Detection">
          <div className="space-y-3">
            {anomalies.data.map(a => (
              <div key={a.category} className="flex items-start gap-3 rounded-lg bg-amber-50 p-4">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">{a.category}</p>
                  <p className="text-sm text-amber-700">
                    Spent {formatCurrency(a.currentMonth)} this month — {a.percentageIncrease.toFixed(0)}% above your
                    3-month average of {formatCurrency(a.avgLast3Months)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
