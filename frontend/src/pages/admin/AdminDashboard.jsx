import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import dashboardService from '../../services/dashboardService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import StatusBadge from '../../components/common/StatusBadge'
import { extractErrorMessage } from '../../services/api'

function StatCard({ label, value, accent = 'text-ink-900', icon }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-stone-500">{label}</p>
        <span className="text-stone-300">{icon}</span>
      </div>
      <p className={`mt-2 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    dashboardService.getStats()
      .then(setStats)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  if (loading) return <LoadingSpinner label="Loading dashboard..." />
  if (error) return <ErrorMessage message={error} onRetry={load} />
  if (!stats) return null

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Dashboard Overview</h1>
      <p className="mt-1 text-sm text-stone-500">Snapshot of your catering business performance.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="Total Customers" value={stats.total_customers} />
        <StatCard label="Total Packages" value={stats.total_packages} />
        <StatCard label="Total Orders" value={stats.total_orders} />
        <StatCard label="Pending Orders" value={stats.pending_orders} accent="text-amber-600" />
        <StatCard label="Completed Orders" value={stats.completed_orders} accent="text-green-600" />
        <StatCard label="Cancelled Orders" value={stats.cancelled_orders} accent="text-red-600" />
        <StatCard label="Pending Payments" value={stats.pending_payments} accent="text-amber-600" />
        <StatCard label="Total Sales" value={`₱${Number(stats.total_sales).toLocaleString()}`} accent="text-brand-700" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm font-semibold text-brand-700 hover:underline">View all →</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-left text-xs uppercase text-stone-400">
                  <th className="pb-2">Order #</th>
                  <th className="pb-2">Customer</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 font-medium text-ink-800">
                      <Link to={`/admin/orders`} className="hover:text-brand-700">{o.order_number}</Link>
                    </td>
                    <td className="py-2.5 text-stone-600">{`${o.customer__first_name} ${o.customer__last_name}`.trim() || '—'}</td>
                    <td className="py-2.5"><StatusBadge status={o.status} /></td>
                    <td className="py-2.5 text-right font-semibold text-ink-800">₱{Number(o.total_amount).toLocaleString()}</td>
                  </tr>
                ))}
                {stats.recent_orders.length === 0 && (
                  <tr><td colSpan={4} className="py-6 text-center text-stone-400">No orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-lg font-bold text-ink-900">Top Packages</h2>
          <ul className="mt-4 space-y-3">
            {stats.top_packages.map((p, idx) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-ink-800">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">{idx + 1}</span>
                  {p.name}
                </span>
                <span className="font-semibold text-stone-500">{p.order_count} orders</span>
              </li>
            ))}
            {stats.top_packages.length === 0 && <p className="text-sm text-stone-400">No data yet.</p>}
          </ul>
        </div>
      </div>
    </div>
  )
}
