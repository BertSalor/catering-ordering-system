import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import orderService from '../services/orderService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import StatusBadge from '../components/common/StatusBadge'
import OrderStatusTimeline from '../components/OrderStatusTimeline'
import { extractErrorMessage } from '../services/api'

export default function OrderTracking() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    orderService.get(id)
      .then(setOrder)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSpinner fullPage label="Loading tracking info..." />
  if (error) return <div className="mx-auto max-w-2xl px-4 py-16"><ErrorMessage message={error} /></div>
  if (!order) return null

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-900">Track Order {order.order_number}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Event: {order.event_date} at {order.event_time} · {order.venue}
      </p>

      <div className="card mt-8 p-6">
        <OrderStatusTimeline status={order.status} history={order.status_history} />
      </div>

      <Link to={`/orders/${id}`} className="mt-6 inline-block text-sm font-medium text-stone-500 hover:text-brand-700">← Back to order details</Link>
    </div>
  )
}
