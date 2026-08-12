import { useEffect, useState } from 'react'
import orderService from '../../services/orderService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import { extractErrorMessage } from '../../services/api'

const STATUS_OPTIONS = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageInfo, setPageInfo] = useState({ hasNext: false, hasPrev: false })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [updating, setUpdating] = useState(null)

  const load = () => {
    setLoading(true)
    const params = { page, ordering: '-created_at' }
    if (status) params.status = status
    if (search) params.search = search
    orderService.list(params)
      .then((res) => {
        setOrders(res.data?.results || res.data || [])
        setPageInfo({ hasNext: !!res.data?.next, hasPrev: !!res.data?.previous })
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [status, page])

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId)
    try {
      await orderService.updateStatus(orderId, newStatus)
      load()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Orders</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          placeholder="Search order # or customer..."
          defaultValue={search}
          onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(e.currentTarget.value); setPage(1); load() } }}
          className="input-field max-w-xs text-sm"
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="input-field max-w-[180px] text-sm">
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      <div className="mt-6">
        {loading && <LoadingSpinner label="Loading orders..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && orders.length === 0 && <EmptyState title="No orders found" />}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="card p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <button onClick={() => setExpanded(expanded === order.id ? null : order.id)} className="font-semibold text-ink-900 hover:text-brand-700">
                      {order.order_number}
                    </button>
                    <p className="text-xs text-stone-500">{order.customer_name} · {order.venue} · {order.event_date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-brand-700">₱{Number(order.total_amount).toLocaleString()}</span>
                    <StatusBadge status={order.payment_status} />
                    <StatusBadge status={order.status} />
                    {order.status !== 'completed' && order.status !== 'cancelled' && (
                      <select
                        value=""
                        disabled={updating === order.id}
                        onChange={(e) => e.target.value && handleStatusChange(order.id, e.target.value)}
                        className="input-field w-auto py-1.5 text-xs"
                      >
                        <option value="">Update status…</option>
                        {STATUS_OPTIONS.filter((s) => s !== order.status).map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}
                  </div>
                </div>
                {expanded === order.id && (
                  <div className="mt-3 border-t border-stone-100 pt-3 text-sm text-stone-600">
                    <p>Guests: {order.item_count} item(s) in order · Contact through customer profile for details.</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} hasNext={pageInfo.hasNext} hasPrev={pageInfo.hasPrev} onPageChange={setPage} />
      </div>
    </div>
  )
}
