import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useCart from '../hooks/useCart'
import LoadingSpinner from '../components/common/LoadingSpinner'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { resolveImage, FALLBACK_IMAGE } from '../components/PackageCard'
import { extractErrorMessage } from '../services/api'

export default function Cart() {
  const { cart, loading, refreshCart, updateQuantity, removeItem, clearCart } = useCart()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => { refreshCart() }, [refreshCart])

  const handleQuantity = async (itemId, quantity) => {
    if (quantity < 1) return
    setBusyId(itemId)
    setError('')
    try {
      await updateQuantity(itemId, quantity)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleRemove = async (itemId) => {
    setBusyId(itemId)
    try {
      await removeItem(itemId)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  if (loading && !cart) return <LoadingSpinner fullPage label="Loading your cart..." />

  const items = cart?.items || []

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-ink-900">Your Cart</h1>
      {error && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your cart is empty"
            description="Browse our catering packages and add your favorites."
            action={<Link to="/packages" className="btn-primary px-5 py-2.5 text-sm">Browse Packages</Link>}
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div key={item.id} className="card flex gap-4 p-4">
                <img
                  src={resolveImage(item.package_image)}
                  alt={item.package_name}
                  className="h-24 w-24 shrink-0 rounded-lg object-cover"
                  onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/packages/${item.package}`} className="font-semibold text-ink-900 hover:text-brand-700">{item.package_name}</Link>
                      {item.package_status !== 'active' && (
                        <p className="text-xs font-medium text-red-600">No longer available — please remove.</p>
                      )}
                      <p className="text-sm text-stone-500">₱{Number(item.unit_price).toLocaleString()} each</p>
                    </div>
                    <button onClick={() => handleRemove(item.id)} disabled={busyId === item.id} className="text-xs font-semibold text-red-600 hover:underline">Remove</button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-stone-300">
                      <button className="px-3 py-1 text-lg" disabled={busyId === item.id} onClick={() => handleQuantity(item.id, item.quantity - 1)}>−</button>
                      <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                      <button className="px-3 py-1 text-lg" disabled={busyId === item.id} onClick={() => handleQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <span className="font-semibold text-brand-700">₱{Number(item.line_total).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => setConfirmClear(true)} className="text-sm font-medium text-stone-500 hover:text-red-600">Clear cart</button>
          </div>

          <div className="lg:col-span-1">
            <div className="card sticky top-24 p-6">
              <h2 className="text-lg font-bold text-ink-900">Order Summary</h2>
              <div className="mt-4 flex justify-between text-sm text-stone-600">
                <span>Items ({cart.total_items})</span>
                <span>₱{Number(cart.subtotal).toLocaleString()}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-ink-900">
                <span>Total</span>
                <span>₱{Number(cart.subtotal).toLocaleString()}</span>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                disabled={items.some((i) => i.package_status !== 'active')}
                className="btn-primary mt-6 w-full py-3"
              >
                Proceed to Checkout
              </button>
              <Link to="/packages" className="mt-3 block text-center text-sm font-medium text-stone-500 hover:text-brand-700">Continue Shopping</Link>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        message="This will remove all items from your cart. This cannot be undone."
        confirmLabel="Clear Cart"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => { await clearCart(); setConfirmClear(false) }}
      />
    </div>
  )
}
