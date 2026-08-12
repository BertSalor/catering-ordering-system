import { useEffect, useState } from 'react'
import dashboardService from '../../services/dashboardService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import { extractErrorMessage } from '../../services/api'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageInfo, setPageInfo] = useState({ hasNext: false, hasPrev: false })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    const params = { page }
    if (search) params.search = search
    dashboardService.listCustomers(params)
      .then((res) => {
        setCustomers(res.data?.results || res.data || [])
        setPageInfo({ hasNext: !!res.data?.next, hasPrev: !!res.data?.previous })
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [page])

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Customers</h1>

      <div className="mt-4">
        <input
          placeholder="Search by name, username, or email..."
          defaultValue={search}
          onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(e.currentTarget.value); setPage(1); load() } }}
          className="input-field max-w-sm text-sm"
        />
      </div>

      <div className="mt-6">
        {loading && <LoadingSpinner label="Loading customers..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && customers.length === 0 && <EmptyState title="No customers found" />}
        {!loading && !error && customers.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-left text-xs uppercase text-stone-500">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-medium text-ink-800">{`${c.first_name} ${c.last_name}`.trim() || '—'}</td>
                    <td className="px-4 py-3 text-stone-600">{c.username}</td>
                    <td className="px-4 py-3 text-stone-600">{c.email}</td>
                    <td className="px-4 py-3 text-stone-500">{c.phone_number || '—'}</td>
                    <td className="px-4 py-3 text-stone-500">{new Date(c.date_joined).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} hasNext={pageInfo.hasNext} hasPrev={pageInfo.hasPrev} onPageChange={setPage} />
      </div>
    </div>
  )
}
