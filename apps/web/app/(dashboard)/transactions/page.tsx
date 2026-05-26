'use client'

import { useState } from 'react'
import { useGetTransactionsQuery, useDeleteTransactionMutation } from '@/lib/api/transactionApi'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import { Trash2, Plus } from 'lucide-react'
import TransactionForm from './TransactionForm'

export default function TransactionsPage() {
  const [cursor, setCursor] = useState<string | undefined>()
  const [showForm, setShowForm] = useState(false)
  const { data, isLoading, isFetching } = useGetTransactionsQuery({ cursor, limit: 20 })
  const [deleteTransaction] = useDeleteTransactionMutation()

  const transactions = data?.data.items ?? []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add transaction
        </Button>
      </div>

      {showForm && <TransactionForm onClose={() => setShowForm(false)} />}

      <Card>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-gray-100" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">No transactions yet. Add your first one!</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {transactions.map(t => (
              <div key={t.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-4">
                  <span className={`inline-flex h-2 w-2 rounded-full ${t.type === 'INCOME' ? 'bg-green-400' : 'bg-red-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.merchant || t.category}</p>
                    <p className="text-xs text-gray-400">
                      {t.category} · {new Date(t.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-sm font-semibold ${t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                    {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                  </span>
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data?.data.hasNextPage && (
          <div className="mt-4 flex justify-center">
            <Button
              variant="ghost"
              loading={isFetching}
              onClick={() => setCursor(data.data.nextCursor ?? undefined)}
            >
              Load more
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
