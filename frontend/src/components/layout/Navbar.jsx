import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import useCart from '../../hooks/useCart'

const links = [
  { to: '/', label: 'Home' },
  { to: '/packages', label: 'Packages' },
]

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { itemCount } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    setProfileOpen(false)
    navigate('/')
  }

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition hover:text-brand-700 ${isActive ? 'text-brand-700' : 'text-ink-700'}`

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-lg font-display font-bold text-white">S</span>
          <span className="font-display text-xl font-bold text-ink-900">Savory Events</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
          {isAuthenticated && !isAdmin && (
            <NavLink to="/my-orders" className={linkClass}>My Orders</NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>Admin Dashboard</NavLink>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isAdmin && (
            <Link to="/cart" className="relative rounded-full p-2 text-ink-700 hover:bg-stone-100" aria-label="Cart">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 1.94-4.716 2.436-7.216a1.157 1.157 0 00-1.11-1.34H5.106M7.5 14.25L5.106 5.507M7.5 14.25L4.5 15.75m3-1.5H6M9.75 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm9 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-stone-200 py-1.5 pl-1.5 pr-3 text-sm font-medium text-ink-800 hover:bg-stone-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-200 text-xs font-semibold uppercase">
                  {user?.first_name?.[0] || user?.username?.[0]}
                </span>
                <span className="hidden sm:inline">{user?.first_name || user?.username}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-stone-200 bg-white py-1.5 shadow-card" onMouseLeave={() => setProfileOpen(false)}>
                  <Link to="/profile" className="block px-4 py-2 text-sm text-ink-700 hover:bg-stone-50" onClick={() => setProfileOpen(false)}>Profile</Link>
                  {!isAdmin && <Link to="/my-orders" className="block px-4 py-2 text-sm text-ink-700 hover:bg-stone-50" onClick={() => setProfileOpen(false)}>My Orders</Link>}
                  {isAdmin && <Link to="/admin" className="block px-4 py-2 text-sm text-ink-700 hover:bg-stone-50" onClick={() => setProfileOpen(false)}>Admin Dashboard</Link>}
                  <button onClick={handleLogout} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-secondary px-4 py-2 text-xs">Login</Link>
              <Link to="/register" className="btn-primary px-4 py-2 text-xs">Sign Up</Link>
            </div>
          )}

          <button className="rounded-md p-2 text-ink-700 hover:bg-stone-100 md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="flex flex-col gap-1 border-t border-stone-200 bg-white px-4 py-3 md:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'} onClick={() => setMenuOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          {isAuthenticated && !isAdmin && <NavLink to="/my-orders" className={linkClass} onClick={() => setMenuOpen(false)}>My Orders</NavLink>}
          {isAdmin && <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>Admin Dashboard</NavLink>}
          {!isAuthenticated && (
            <div className="mt-2 flex gap-2">
              <Link to="/login" className="btn-secondary flex-1 px-4 py-2 text-xs" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="btn-primary flex-1 px-4 py-2 text-xs" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
