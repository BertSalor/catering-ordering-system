import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import packageService from '../services/packageService'
import PackageCard from '../components/PackageCard'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'
import Pagination from '../components/common/Pagination'
import { extractErrorMessage } from '../services/api'

export default function Packages() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [packages, setPackages] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 1, hasNext: false, hasPrev: false })

  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const ordering = searchParams.get('ordering') || '-created_at'
  const page = Number(searchParams.get('page') || 1)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, ordering }
    if (search) params.search = search
    if (category) params.category = category

    packageService.list(params)
      .then((res) => {
        const results = res.data?.results ?? res.data ?? []
        setPackages(results)
        setPageInfo({ page, hasNext: !!res.data?.next, hasPrev: !!res.data?.previous })
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [search, category, ordering, page])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    packageService.listCategories().then((res) => setCategories(res.data?.results || res.data || [])).catch(() => {})
  }, [])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setSearchParams(next)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-ink-900">Catering Packages</h1>
      <p className="mt-1 text-stone-500">Find the perfect package for your next event.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          defaultValue={search}
          placeholder="Search packages..."
          onKeyDown={(e) => { if (e.key === 'Enter') updateParam('search', e.currentTarget.value) }}
          onBlur={(e) => updateParam('search', e.currentTarget.value)}
          className="input-field sm:max-w-xs"
        />
        <select value={category} onChange={(e) => updateParam('category', e.target.value)} className="input-field sm:max-w-[200px]">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={ordering} onChange={(e) => updateParam('ordering', e.target.value)} className="input-field sm:max-w-[200px]">
          <option value="-created_at">Newest</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
          <option value="name">Name: A-Z</option>
        </select>
      </div>

      <div className="mt-8">
        {loading && <LoadingSpinner label="Loading packages..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && packages.length === 0 && (
          <EmptyState title="No packages found" description="Try adjusting your search or filters." />
        )}
        {!loading && !error && packages.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}
          </div>
        )}
        <Pagination page={pageInfo.page} hasNext={pageInfo.hasNext} hasPrev={pageInfo.hasPrev} onPageChange={(p) => updateParam('page', p)} />
      </div>
    </div>
  )
}
