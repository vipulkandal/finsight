'use client'

import { useState } from 'react'
import { useGetBudgetUtilizationQuery, useSetBudgetMutation, useDeleteBudgetMutation } from '@/lib/api/budgetApi'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Trash2 } from 'lucide-react'

const CATEGORIES = ['FOOD','TRANSPORT','HOUSING','UTILITIES','HEALTHCARE','ENTERTAINMENT','SHOPPING','EDUCATION','OTHER']

const currentMonth = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function BudgetsPage() {
  const month = currentMonth()
  const { data, isLoading } = useGetBudgetUtilizationQuery({ month })
  const [setBudget, { isLoading: saving }] = useSetBudgetMutation()
  const [deleteBudget] = useDeleteBudgetMutation()
  const [form, setForm] = useState({ category: '', monthlyLimit: '' })

  const handleSave = async () => {
    if (!form.category || !form.monthlyLimit) return
    await setBudget({ category: form.category, month, monthlyLimit: Number(form.monthlyLimit) })
    setForm({ category: '', monthlyLimit: '' })
  }

  const budgets = data?.data ?? []

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Budgets</h2>

      <Card title={`Set Budget — ${month}`}>
        <div className="flex gap-3">
          <select
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm flex-1"
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
          >
            <option value="">Select category...</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            type="number"
            placeholder="Monthly limit ($)"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm w-44"
            value={form.monthlyLimit}
            onChange={e => setForm(f => ({ ...f, monthlyLimit: e.target.value }))}
          />
          <Button onClick={handleSave} loading={saving} disabled={!form.category || !form.monthlyLimit}>
            Save
          </Button>
        </div>
      </Card>

      <Card title="Budget Utilization">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-gray-100" />)}
          </div>
        ) : budgets.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">No budgets set for this month.</p>
        ) : (
          <div className="space-y-4">
            {budgets.map(b => {
              const pct = Math.min(b.percentage, 100)
              const over = b.percentage > 100
              return (
                <div key={b.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-900">{b.category}</span>
                    <div className="flex items-center gap-3">
                      <span className={cn('text-xs', over ? 'text-red-600 font-semibold' : 'text-gray-500')}>
                        {formatCurrency(b.spent)} / {formatCurrency(b.monthlyLimit)}
                        {over && ' ⚠ Over budget'}
                      </span>
                      <button onClick={() => deleteBudget(b.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={cn('h-2 rounded-full transition-all', over ? 'bg-red-500' : pct > 80 ? 'bg-amber-400' : 'bg-indigo-500')}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-right text-xs text-gray-400">{b.percentage.toFixed(0)}%</p>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
