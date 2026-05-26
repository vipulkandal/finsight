'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ArrowLeftRight, BarChart2, PiggyBank, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useDispatch } from 'react-redux'
import { clearCredentials } from '@/lib/slices/authSlice'
import { useLogoutMutation } from '@/lib/api/authApi'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/budgets', label: 'Budgets', icon: PiggyBank },
]

export default function Sidebar() {
  const pathname = usePathname()
  const dispatch = useDispatch()
  const router = useRouter()
  const [logout] = useLogoutMutation()

  const handleLogout = async () => {
    await logout().catch(() => {})
    dispatch(clearCredentials())
    router.push('/login')
  }

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-gray-200 bg-white px-4 py-6">
      <div className="mb-8 px-2">
        <h1 className="text-xl font-bold text-indigo-600">FinSight</h1>
        <p className="text-xs text-gray-400">Expense Analytics</p>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </aside>
  )
}
