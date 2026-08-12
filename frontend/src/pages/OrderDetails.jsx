import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import orderService from '../services/orderService'
import reviewService from '../services/reviewService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import StatusBadge from '../components/common/StatusBadge'
import ConfirmDialog from '../components/common/ConfirmDialog'
import RatingStars from '../components/common/RatingStars'
import { resolveImage, FALLBACK_IMAGE } from '../components/PackageCard'
import { extractErrorMessage } from '../services/api'

export default function OrderDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [reviewedPackageIds, setReviewedPackageIds] = useState([])

  const load = () => {
    setLoading(true)
    orderService.get(id)
      .then((data) => setOrder(data))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [id])

  useEffect(() => {
    if (order?.status === 'completed') {
      reviewService.list({ order: id }).then((res) => {
        const list = res.data?.results || res.data || []
        setReviewedPackageIds(list.map((r) => r.package))
      }).catch(() => {})
    }
  }, [order, id])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      const updated = await orderService.cancel(id)
      setOrder(updated)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setCancelling(false)
      setConfirmCancel(false)
    }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading order..." />
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorMessage message={error} /></div>
  if (!order) return null

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">{order.order_number}</h1>
          <p className="text-sm text-stone-500">Placed on {new Date(order.created_at).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <Link to={`/orders/${id}/track`} className="btn-secondary px-4 py-2 text-xs">Track Order</Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Event Details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-stone-500">Date</dt><dd className="font-medium text-ink-800">{order.event_date}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Time</dt><dd className="font-medium text-ink-800">{order.event_time}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Venue</dt><dd className="font-medium text-ink-800 text-right">{order.venue}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Guests</dt><dd className="font-medium text-ink-800">{order.guest_count}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Contact</dt><dd className="font-medium text-ink-800">{order.contact_number}</dd></div>
          </dl>
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Payment</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-stone-500">Method</dt><dd className="font-medium capitalize text-ink-800">{order.payment_method.replace('_', ' ')}</dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Status</dt><dd><StatusBadge status={order.payment_status} /></dd></div>
            <div className="flex justify-between"><dt className="text-stone-500">Total</dt><dd className="font-bold text-brand-700">₱{Number(order.total_amount).toLocaleString()}</dd></div>
          </dl>
          {order.payment_status === 'unpaid' && order.status === 'pending' && (
            <Link to={`/payment/${order.id}`} className="btn-primary mt-4 block w-full py-2 text-center text-sm">Upload Payment Receipt</Link>
          )}
        </div>
      </div>

      {order.special_requests && (
        <div className="card mt-6 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Special Requests</h2>
          <p className="mt-2 text-sm text-ink-800">{order.special_requests}</p>
        </div>
      )}

      <div className="card mt-6 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Items</h2>
        <ul className="mt-3 divide-y divide-stone-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <img src={resolveImage(item.package_image)} alt={item.package_name} className="h-14 w-14 rounded-lg object-cover" onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }} />
              <div className="flex-1">
                <p className="text-sm font-medium text-ink-900">{item.package_name}</p>
                <p className="text-xs text-stone-500">₱{Number(item.unit_price).toLocaleString()} × {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold text-ink-800">₱{Number(item.line_total).toLocaleString()}</span>
              {order.status === 'completed' && (
                reviewedPackageIds.includes(item.package) ? (
                  <span className="text-xs font-medium text-green-600">Reviewed ✓</span>
                ) : (
                  <button onClick={() => navigate(`/reviews?order=${order.id}&package=${item.package}`)} className="btn-secondary px-3 py-1.5 text-xs">Leave a Review</button>
                )
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex justify-between">
        <Link to="/my-orders" className="text-sm font-medium text-stone-500 hover:text-brand-700">← Back to my orders</Link>
        {order.is_cancellable && (
          <button onClick={() => setConfirmCancel(true)} className="text-sm font-semibold text-red-600 hover:underline">Cancel this order</button>
        )}
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this order?"
        message="This action cannot be undone. Your order will be marked as cancelled."
        confirmLabel={cancelling ? 'Cancelling...' : 'Cancel Order'}
        danger
        onCancel={() => setConfirmCancel(false)}
        onConfirm={handleCancel}
      />
    </div>
  )
}
