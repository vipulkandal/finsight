'use client'

import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import { formatMonth, formatCurrency } from '@/lib/utils'

interface TrendChartProps {
  data: { month: string; income: number; expense: number }[]
}

export default function TrendChart({ data }: TrendChartProps) {
  const formatted = data.map(d => ({ ...d, month: formatMonth(d.month) }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={formatted} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
        <YAxis tickFormatter={(v) => `$${v}`} tick={{ fontSize: 12 }} />
        <Tooltip formatter={(v) => formatCurrency(Number(v))} />
        <Legend />
        <Area type="monotone" dataKey="income" stroke="#6366f1" fill="url(#income)" strokeWidth={2} />
        <Area type="monotone" dataKey="expense" stroke="#f43f5e" fill="url(#expense)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
