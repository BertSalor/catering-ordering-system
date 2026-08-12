import { useEffect, useState } from 'react'
import dashboardService from '../../services/dashboardService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import { extractErrorMessage } from '../../services/api'

function Bar({ label, value, max, accent = 'bg-brand-600' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div>
      <div className="flex justify-between text-xs text-stone-500">
        <span className="capitalize">{label}</span>
        <span>{value}</span>
      </div>
      <div className="mt-1 h-2.5 w-full rounded-full bg-stone-100">
        <div className={`h-2.5 rounded-full ${accent}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function AdminReports() {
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

  if (loading) return <LoadingSpinner label="Loading reports..." />
  if (error) return <ErrorMessage message={error} onRetry={load} />
  if (!stats) return null

  const statusCounts = {
    pending: stats.pending_orders,
    confirmed: stats.confirmed_orders,
    preparing: stats.preparing_orders,
    ready: stats.ready_orders,
    completed: stats.completed_orders,
    cancelled: stats.cancelled_orders,
  }
  const maxStatus = Math.max(...Object.values(statusCounts), 1)

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Reports</h1>
      <p className="mt-1 text-sm text-stone-500">Business performance at a glance.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-bold text-ink-900">Orders by Status</h2>
          <div className="mt-4 space-y-4">
            {Object.entries(statusCounts).map(([status, count]) => (
              <Bar key={status} label={status} value={count} max={maxStatus} accent={status === 'cancelled' ? 'bg-red-500' : status === 'completed' ? 'bg-green-600' : 'bg-brand-600'} />
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold text-ink-900">Payments Overview</h2>
          <div className="mt-4 space-y-4">
            <Bar label="Verified" value={stats.verified_payments} max={Math.max(stats.verified_payments, stats.pending_payments, 1)} accent="bg-green-600" />
            <Bar label="Pending" value={stats.pending_payments} max={Math.max(stats.verified_payments, stats.pending_payments, 1)} accent="bg-amber-500" />
          </div>
          <div className="mt-6 rounded-xl bg-brand-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-brand-700">Total Sales (Completed Orders)</p>
            <p className="mt-1 text-2xl font-bold text-brand-800">₱{Number(stats.total_sales).toLocaleString()}</p>
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-ink-900">Top Performing Packages</h2>
          <div className="mt-4 space-y-3">
            {stats.top_packages.map((p) => (
              <Bar key={p.id} label={p.name} value={p.order_count} max={Math.max(...stats.top_packages.map((x) => x.order_count), 1)} />
            ))}
            {stats.top_packages.length === 0 && <p className="text-sm text-stone-400">No order data yet.</p>}
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-ink-900">Key Metrics</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div><p className="text-xs text-stone-500">Total Customers</p><p className="text-xl font-bold text-ink-900">{stats.total_customers}</p></div>
            <div><p className="text-xs text-stone-500">Total Packages</p><p className="text-xl font-bold text-ink-900">{stats.total_packages}</p></div>
            <div><p className="text-xs text-stone-500">Total Orders</p><p className="text-xl font-bold text-ink-900">{stats.total_orders}</p></div>
            <div><p className="text-xs text-stone-500">Orders (30 days)</p><p className="text-xl font-bold text-ink-900">{stats.recent_orders_30d}</p></div>
          </div>
        </div>
      </div>
    </div>
  )
}
