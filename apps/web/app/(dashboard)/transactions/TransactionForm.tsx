'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateTransactionMutation } from '@/lib/api/transactionApi'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { X } from 'lucide-react'

const CATEGORIES = ['FOOD','TRANSPORT','HOUSING','UTILITIES','HEALTHCARE','ENTERTAINMENT','SHOPPING','EDUCATION','SALARY','FREELANCE','INVESTMENT','OTHER']

const schema = z.object({
  amount: z.number().positive('Amount must be positive'),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1, 'Category is required'),
  date: z.string().min(1, 'Date is required'),
  merchant: z.string().optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function TransactionForm({ onClose }: { onClose: () => void }) {
  const [create, { isLoading }] = useCreateTransactionMutation()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'EXPENSE', date: new Date().toISOString().split('T')[0] },
  })

  const onSubmit = async (data: FormData) => {
    await create(data).unwrap()
    onClose()
  }

  return (
    <Card title="New Transaction">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
        <X className="h-5 w-5" />
      </button>
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
        <Input id="amount" label="Amount" type="number" step="0.01" error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Type</label>
          <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" {...register('type')}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Category</label>
          <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" {...register('category')}>
            <option value="">Select...</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
        </div>
        <Input id="date" label="Date" type="date" error={errors.date?.message} {...register('date')} />
        <Input id="merchant" label="Merchant (optional)" error={errors.merchant?.message} {...register('merchant')} />
        <Input id="notes" label="Notes (optional)" error={errors.notes?.message} {...register('notes')} />
        <div className="col-span-2 flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isLoading}>Save transaction</Button>
        </div>
      </form>
    </Card>
  )
}
