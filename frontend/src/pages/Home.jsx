import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import packageService from '../services/packageService'
import PackageCard from '../components/PackageCard'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import { extractErrorMessage } from '../services/api'

const HERO_IMAGE = 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1600&q=80'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([
      packageService.list({ ordering: '-created_at', page_size: 6 }),
      packageService.listCategories(),
    ])
      .then(([pkgRes, catRes]) => {
        if (!mounted) return
        setFeatured(pkgRes.data?.results || pkgRes.data || [])
        setCategories(catRes.data?.results || catRes.data || [])
      })
      .catch((err) => mounted && setError(extractErrorMessage(err)))
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900">
        <img src={HERO_IMAGE} alt="Catering spread" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:px-8">
          <span className="rounded-full bg-brand-600/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-white">
            Cebu's Trusted Catering Partner
          </span>
          <h1 className="max-w-2xl font-display text-4xl font-bold text-white sm:text-5xl">
            Unforgettable Events Start With Exceptional Food
          </h1>
          <p className="max-w-xl text-lg text-stone-200">
            From intimate gatherings to grand celebrations, browse our curated catering packages and book your event in minutes.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/packages" className="btn-primary px-6 py-3 text-sm">Browse Packages</Link>
            <Link to="/register" className="btn-secondary bg-white/10 px-6 py-3 text-sm text-white hover:bg-white/20">Create an Account</Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-ink-900">Catering For Every Occasion</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/packages?category=${cat.id}`}
                className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-ink-800 shadow-sm transition hover:border-brand-600 hover:text-brand-700"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured packages */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-ink-900">Featured Packages</h2>
          <Link to="/packages" className="text-sm font-semibold text-brand-700 hover:underline">View all →</Link>
        </div>

        <div className="mt-6">
          {loading && <LoadingSpinner label="Loading packages..." />}
          {!loading && error && <ErrorMessage message={error} />}
          {!loading && !error && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-ink-900">How It Works</h2>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['1', 'Browse Packages', 'Explore packages by occasion, guest count, and budget.'],
              ['2', 'Add to Cart', 'Pick your favorites and review the menu included.'],
              ['3', 'Checkout & Pay', 'Confirm your event details and upload your payment receipt.'],
              ['4', 'Track & Enjoy', 'Track your order status until the big day arrives.'],
            ].map(([num, title, desc]) => (
              <div key={num} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">{num}</div>
                <h3 className="mt-4 font-semibold text-ink-900">{title}</h3>
                <p className="mt-1 text-sm text-stone-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
