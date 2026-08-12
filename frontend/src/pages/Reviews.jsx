import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import orderService from '../services/orderService'
import reviewService from '../services/reviewService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import RatingStars from '../components/common/RatingStars'
import { extractErrorMessage } from '../services/api'

export default function Reviews() {
  const [searchParams] = useSearchParams()
  const preselectedOrder = searchParams.get('order')
  const preselectedPackage = searchParams.get('package')

  const [completedOrders, setCompletedOrders] = useState([])
  const [myReviews, setMyReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedOrder, setSelectedOrder] = useState(preselectedOrder || '')
  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null)
  const [selectedPackage, setSelectedPackage] = useState(preselectedPackage || '')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([
      orderService.list({ status: 'completed', page_size: 50 }),
      reviewService.list({ page_size: 100 }),
    ])
      .then(([orderRes, reviewRes]) => {
        setCompletedOrders(orderRes.data?.results || orderRes.data || [])
        setMyReviews(reviewRes.data?.results || reviewRes.data || [])
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  useEffect(() => {
    if (!selectedOrder) { setSelectedOrderDetail(null); return }
    orderService.get(selectedOrder).then(setSelectedOrderDetail).catch(() => setSelectedOrderDetail(null))
  }, [selectedOrder])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSuccess('')
    if (!selectedOrder || !selectedPackage) {
      setFormError('Please select an order and package to review.')
      return
    }
    setSubmitting(true)
    try {
      await reviewService.create({ order: selectedOrder, package: selectedPackage, rating, comment })
      setSuccess('Thank you for your review!')
      setComment('')
      setRating(5)
      load()
    } catch (err) {
      setFormError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading your reviews..." />

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-ink-900">Ratings & Reviews</h1>
      <p className="mt-1 text-stone-500">Share your experience with packages from your completed orders.</p>

      <div className="card mt-8 p-6">
        <h2 className="text-lg font-bold text-ink-900">Write a Review</h2>
        {completedOrders.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">You don't have any completed orders to review yet.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {formError && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>}
            {success && <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>}

            <div>
              <label className="label-field">Order</label>
              <select value={selectedOrder} onChange={(e) => { setSelectedOrder(e.target.value); setSelectedPackage('') }} className="input-field">
                <option value="">Select a completed order</option>
                {completedOrders.map((o) => <option key={o.id} value={o.id}>{o.order_number} — {o.event_date}</option>)}
              </select>
            </div>

            {selectedOrderDetail && (
              <div>
                <label className="label-field">Package</label>
                <select value={selectedPackage} onChange={(e) => setSelectedPackage(e.target.value)} className="input-field">
                  <option value="">Select a package</option>
                  {(selectedOrderDetail.items || []).map((item) => (
                    <option key={item.package} value={item.package}>{item.package_name}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="label-field">Rating</label>
              <RatingStars rating={rating} interactive size="lg" onChange={setRating} />
            </div>

            <div>
              <label className="label-field">Comment</label>
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="input-field" rows={3} placeholder="Tell others about your experience..." />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary px-6 py-2.5">
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-bold text-ink-900">My Reviews</h2>
        <div className="mt-4 space-y-3">
          {myReviews.length === 0 && <EmptyState title="No reviews submitted yet" />}
          {myReviews.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-center justify-between">
                <Link to={`/packages/${r.package}`} className="font-semibold text-ink-900 hover:text-brand-700">{r.package_name}</Link>
                <RatingStars rating={r.rating} />
              </div>
              {r.comment && <p className="mt-2 text-sm text-stone-600">{r.comment}</p>}
              <p className="mt-1 text-xs text-stone-400">{new Date(r.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
