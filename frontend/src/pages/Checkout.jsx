import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import useCart from '../hooks/useCart'
import orderService from '../services/orderService'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import { extractErrorMessage } from '../services/api'

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'gcash', label: 'GCash' },
  { value: 'maya', label: 'Maya' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
]

const initialForm = {
  event_date: '', event_time: '', venue: '', contact_number: '',
  guest_count: '', special_requests: '', payment_method: 'gcash',
}

export default function Checkout() {
  const { cart, loading, refreshCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { refreshCart() }, [refreshCart])

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.event_date || !form.event_time || !form.venue || !form.contact_number || !form.guest_count) {
      setError('Please fill in all required fields.')
      return
    }
    setSubmitting(true)
    try {
      const order = await orderService.create({ ...form, guest_count: Number(form.guest_count) })
      await refreshCart()
      navigate(`/payment/${order.id}`)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading && !cart) return <LoadingSpinner fullPage label="Loading checkout..." />

  const items = cart?.items || []
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add a catering package before proceeding to checkout."
          action={<Link to="/packages" className="btn-primary px-5 py-2.5 text-sm">Browse Packages</Link>}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-ink-900">Checkout</h1>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-2">
          <div className="card space-y-4 p-6">
            <h2 className="text-lg font-bold text-ink-900">Event Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-field">Event Date *</label>
                <input type="date" name="event_date" value={form.event_date} onChange={handleChange} className="input-field" required min={new Date().toISOString().split('T')[0]} />
              </div>
              <div>
                <label className="label-field">Event Time *</label>
                <input type="time" name="event_time" value={form.event_time} onChange={handleChange} className="input-field" required />
              </div>
            </div>
            <div>
              <label className="label-field">Venue *</label>
              <input name="venue" value={form.venue} onChange={handleChange} className="input-field" placeholder="Full venue address" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-field">Contact Number *</label>
                <input name="contact_number" value={form.contact_number} onChange={handleChange} className="input-field" placeholder="09xx xxx xxxx" required />
              </div>
              <div>
                <label className="label-field">Guest Count *</label>
                <input type="number" min={1} name="guest_count" value={form.guest_count} onChange={handleChange} className="input-field" required />
              </div>
            </div>
            <div>
              <label className="label-field">Special Requests</label>
              <textarea name="special_requests" value={form.special_requests} onChange={handleChange} className="input-field" rows={3} placeholder="Dietary restrictions, setup preferences, etc." />
            </div>
          </div>

          <div className="card space-y-3 p-6">
            <h2 className="text-lg font-bold text-ink-900">Payment Method</h2>
            <div className="grid grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((m) => (
                <label key={m.value} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium ${form.payment_method === m.value ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-stone-300 text-ink-700'}`}>
                  <input type="radio" name="payment_method" value={m.value} checked={form.payment_method === m.value} onChange={handleChange} className="accent-brand-600" />
                  {m.label}
                </label>
              ))}
            </div>
            <p className="text-xs text-stone-500">You'll upload your payment receipt on the next step.</p>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Placing order...' : 'Place Order'}
          </button>
        </form>

        <div className="lg:col-span-1">
          <div className="card sticky top-24 p-6">
            <h2 className="text-lg font-bold text-ink-900">Order Summary</h2>
            <ul className="mt-4 space-y-3">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span className="text-stone-600">{item.package_name} × {item.quantity}</span>
                  <span className="font-medium text-ink-800">₱{Number(item.line_total).toLocaleString()}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-ink-900">
              <span>Total</span>
              <span>₱{Number(cart.subtotal).toLocaleString()}</span>
            </div>
            <p className="mt-2 text-xs text-stone-400">Final total is recalculated securely on the server.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
