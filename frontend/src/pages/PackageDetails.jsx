import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import packageService from '../services/packageService'
import reviewService from '../services/reviewService'
import useAuth from '../hooks/useAuth'
import useCart from '../hooks/useCart'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'
import RatingStars from '../components/common/RatingStars'
import { resolveImage, FALLBACK_IMAGE } from '../components/PackageCard'
import { extractErrorMessage } from '../services/api'

export default function PackageDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin } = useAuth()
  const { addToCart } = useCart()

  const [pkg, setPkg] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [addMessage, setAddMessage] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([packageService.get(id), reviewService.list({ package: id, ordering: '-created_at' })])
      .then(([pkgRes, reviewRes]) => {
        if (!mounted) return
        setPkg(pkgRes.data)
        setReviews(reviewRes.data?.results || reviewRes.data || [])
      })
      .catch((err) => mounted && setError(extractErrorMessage(err)))
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [id])

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/packages/${id}` } } })
      return
    }
    setAdding(true)
    setAddMessage('')
    try {
      await addToCart(Number(id), quantity)
      setAddMessage('Added to cart!')
    } catch (err) {
      setAddMessage(extractErrorMessage(err))
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading package..." />
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorMessage message={error} /></div>
  if (!pkg) return null

  const menuByCategory = pkg.menu_items.reduce((acc, item) => {
    const key = item.category || 'Menu';
    (acc[key] = acc[key] || []).push(item)
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="overflow-hidden rounded-2xl bg-stone-100">
            <img
              src={resolveImage(pkg.image)}
              alt={pkg.name}
              className="h-80 w-full object-cover sm:h-96"
              onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
            />
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-bold text-ink-900">Included Menu</h2>
            {pkg.menu_items.length === 0 && (
              <p className="mt-2 text-sm text-stone-500">The menu for this package hasn't been published yet.</p>
            )}
            <div className="mt-4 space-y-6">
              {Object.entries(menuByCategory).map(([cat, items]) => (
                <div key={cat}>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-700">{cat}</h3>
                  <ul className="mt-2 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
                    {items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-4 px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-ink-900">{item.name}</p>
                          {item.description && <p className="text-xs text-stone-500">{item.description}</p>}
                        </div>
                        {item.quantity && <span className="shrink-0 text-xs text-stone-500">{item.quantity}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-ink-900">Customer Reviews</h2>
              <div className="flex items-center gap-2">
                <RatingStars rating={pkg.average_rating} size="md" />
                <span className="text-sm text-stone-500">{pkg.average_rating} ({pkg.review_count} reviews)</span>
              </div>
            </div>
            <div className="mt-4 space-y-4">
              {reviews.length === 0 && <EmptyState title="No reviews yet" description="Be the first to review this package after your event." />}
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-stone-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink-900">{r.customer_name}</p>
                    <RatingStars rating={r.rating} />
                  </div>
                  {r.comment && <p className="mt-2 text-sm text-stone-600">{r.comment}</p>}
                  <p className="mt-1 text-xs text-stone-400">{new Date(r.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card sticky top-24 p-6">
            {pkg.category_name && (
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">{pkg.category_name}</span>
            )}
            <h1 className="mt-3 text-2xl font-bold text-ink-900">{pkg.name}</h1>
            <p className="mt-2 text-sm text-stone-600">{pkg.description}</p>

            <div className="mt-4 flex items-center gap-2 text-sm text-stone-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
              Good for up to {pkg.guest_capacity} guests
            </div>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-brand-700">₱{Number(pkg.price).toLocaleString()}</span>
              <span className="text-sm text-stone-500">/ package</span>
            </div>

            {!isAdmin && (
              <>
                <div className="mt-6 flex items-center gap-3">
                  <label className="text-sm font-medium text-ink-800">Quantity</label>
                  <div className="flex items-center rounded-lg border border-stone-300">
                    <button className="px-3 py-1.5 text-lg" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
                    <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                    <button className="px-3 py-1.5 text-lg" onClick={() => setQuantity((q) => q + 1)}>+</button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={adding || pkg.status !== 'active'}
                  className="btn-primary mt-4 w-full py-3"
                >
                  {pkg.status !== 'active' ? 'Currently Unavailable' : adding ? 'Adding...' : 'Add to Cart'}
                </button>
                {addMessage && <p className="mt-2 text-center text-sm text-stone-600">{addMessage}</p>}
              </>
            )}

            <Link to="/packages" className="mt-4 block text-center text-sm font-medium text-stone-500 hover:text-brand-700">← Back to all packages</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
