import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import orderService from '../services/orderService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'
import Pagination from '../components/common/Pagination'
import StatusBadge from '../components/common/StatusBadge'
import { extractErrorMessage } from '../services/api'

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageInfo, setPageInfo] = useState({ hasNext: false, hasPrev: false })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    const params = { page, ordering: '-created_at' }
    if (status) params.status = status
    orderService.list(params)
      .then((res) => {
        setOrders(res.data?.results || res.data || [])
        setPageInfo({ hasNext: !!res.data?.next, hasPrev: !!res.data?.previous })
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [status, page])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-ink-900">My Orders</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setStatus(tab.value); setPage(1) }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${status === tab.value ? 'bg-brand-600 text-white' : 'bg-white text-ink-700 border border-stone-300 hover:border-brand-500'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading && <LoadingSpinner label="Loading orders..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && orders.length === 0 && (
          <EmptyState title="No orders found" description="Once you place an order, it will show up here." action={<Link to="/packages" className="btn-primary px-5 py-2.5 text-sm">Browse Packages</Link>} />
        )}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`} className="card flex flex-wrap items-center justify-between gap-3 p-5 transition hover:shadow-lg">
                <div>
                  <p className="font-semibold text-ink-900">{order.order_number}</p>
                  <p className="text-sm text-stone-500">{order.venue} · {order.event_date} at {order.event_time}</p>
                  <p className="text-xs text-stone-400">{order.item_count} item(s) · Payment: <span className="capitalize">{order.payment_status}</span></p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-brand-700">₱{Number(order.total_amount).toLocaleString()}</span>
                  <StatusBadge status={order.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
        <Pagination page={page} hasNext={pageInfo.hasNext} hasPrev={pageInfo.hasPrev} onPageChange={setPage} />
      </div>
    </div>
  )
}
