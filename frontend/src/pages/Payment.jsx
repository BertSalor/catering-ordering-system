import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import orderService from '../services/orderService'
import paymentService from '../services/paymentService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import { extractErrorMessage } from '../services/api'

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'gcash', label: 'GCash' },
  { value: 'maya', label: 'Maya' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
]

export default function Payment() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const [method, setMethod] = useState('gcash')
  const [reference, setReference] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    orderService.get(orderId)
      .then((data) => { setOrder(data); setMethod(data.payment_method) })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [orderId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (method !== 'cash' && !receipt) {
      setFormError('Please upload your payment receipt.')
      return
    }
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('order', orderId)
      formData.append('amount', order.total_amount)
      formData.append('method', method)
      formData.append('reference_number', reference)
      if (receipt) formData.append('receipt_image', receipt)
      await paymentService.upload(formData)
      setSuccess(true)
    } catch (err) {
      setFormError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading order..." />
  if (error) return <div className="mx-auto max-w-2xl px-4 py-16"><ErrorMessage message={error} /></div>

  if (success) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">✓</div>
        <h1 className="mt-6 text-2xl font-bold text-ink-900">Payment Submitted!</h1>
        <p className="mt-2 text-stone-500">Your payment receipt for order <strong>{order.order_number}</strong> is being reviewed. We'll confirm your order once it's verified.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to={`/orders/${orderId}`} className="btn-primary px-6 py-3">Track Order</Link>
          <Link to="/packages" className="btn-secondary px-6 py-3">Keep Browsing</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-ink-900">Complete Your Payment</h1>
      <p className="mt-1 text-stone-500">Order <strong>{order.order_number}</strong> · Total due: <strong className="text-brand-700">₱{Number(order.total_amount).toLocaleString()}</strong></p>

      {formError && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>}

      <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label-field">Payment Method</label>
          <div className="grid grid-cols-2 gap-3">
            {PAYMENT_METHODS.map((m) => (
              <label key={m.value} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium ${method === m.value ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-stone-300 text-ink-700'}`}>
                <input type="radio" checked={method === m.value} onChange={() => setMethod(m.value)} className="accent-brand-600" />
                {m.label}
              </label>
            ))}
          </div>
        </div>

        {method !== 'cash' && (
          <>
            <div>
              <label className="label-field">Reference Number</label>
              <input value={reference} onChange={(e) => setReference(e.target.value)} className="input-field" placeholder="Transaction reference number" />
            </div>
            <div>
              <label className="label-field">Upload Receipt *</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => setReceipt(e.target.files?.[0] || null)}
                className="block w-full text-sm text-stone-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-700"
              />
              <p className="mt-1 text-xs text-stone-400">JPG, PNG or WEBP, max 5MB.</p>
            </div>
          </>
        )}

        {method === 'cash' && (
          <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
            You've selected Cash payment. Please prepare the exact amount for our staff on the day of delivery/pickup; an admin will mark this as verified once received.
          </p>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          {submitting ? 'Submitting...' : 'Submit Payment'}
        </button>
      </form>
    </div>
  )
}
