'use client'

import { ResponsiveContainer, PieChart, Pie, Tooltip, Legend } from 'recharts'
import type { PieLabelRenderProps } from 'recharts'
import { formatCurrency } from '@/lib/utils'

const COLORS = ['#6366f1','#f43f5e','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#f97316','#84cc16','#06b6d4','#a855f7']

interface CategoryPieChartProps {
  data: { category: string; total: number }[]
}

const renderLabel = ({ name, percent }: PieLabelRenderProps) =>
  `${name ?? ''} ${(((percent as number) ?? 0) * 100).toFixed(0)}%`

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  const colored = data.map((d, i) => ({ ...d, fill: COLORS[i % COLORS.length] }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={colored}
          dataKey="total"
          nameKey="category"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label={renderLabel}
          labelLine={false}
        />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
