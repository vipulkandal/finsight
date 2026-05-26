import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string
}

export const Card = ({ className, title, children, ...props }: CardProps) => (
  <div className={cn('rounded-xl bg-white p-6 shadow-sm border border-gray-100', className)} {...props}>
    {title && <h3 className="mb-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">{title}</h3>}
    {children}
  </div>
)

export const StatCard = ({ label, value, sub, color = 'indigo' }: {
  label: string
  value: string
  sub?: string
  color?: 'indigo' | 'green' | 'red'
}) => {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-700',
    green: 'bg-green-50 text-green-700',
    red: 'bg-red-50 text-red-700',
  }
  return (
    <div className={cn('rounded-xl p-6', colors[color])}>
      <p className="text-sm font-medium opacity-75">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
      {sub && <p className="mt-1 text-sm opacity-60">{sub}</p>}
    </div>
  )
}
