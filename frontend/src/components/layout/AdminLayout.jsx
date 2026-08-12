import { NavLink, Outlet, Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/packages', label: 'Packages' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/menu-items', label: 'Menu Items' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/reviews', label: 'Reviews' },
  { to: '/admin/reports', label: 'Reports' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen bg-stone-100">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-ink-900 text-stone-300 lg:flex">
        <div className="flex items-center gap-2 px-6 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-lg font-display font-bold text-white">S</span>
          <span className="font-display text-lg font-bold text-white">Admin Panel</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-brand-600 text-white' : 'text-stone-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-4">
          <Link to="/" className="block text-xs text-stone-400 hover:text-white">← Back to storefront</Link>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3.5 sm:px-6">
          <h1 className="text-base font-semibold text-ink-900">Welcome back, {user?.first_name || user?.username}</h1>
          <button onClick={logout} className="btn-secondary px-4 py-2 text-xs">Logout</button>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
