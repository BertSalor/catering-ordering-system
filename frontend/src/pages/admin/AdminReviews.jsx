import { useEffect, useState } from 'react'
import reviewService from '../../services/reviewService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import RatingStars from '../../components/common/RatingStars'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { extractErrorMessage } from '../../services/api'

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [page, setPage] = useState(1)
  const [pageInfo, setPageInfo] = useState({ hasNext: false, hasPrev: false })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => {
    setLoading(true)
    reviewService.list({ page, ordering: '-created_at' })
      .then((res) => {
        setReviews(res.data?.results || res.data || [])
        setPageInfo({ hasNext: !!res.data?.next, hasPrev: !!res.data?.previous })
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [page])

  const handleDelete = async () => {
    try {
      await reviewService.remove(deleteTarget.id)
      setDeleteTarget(null)
      load()
    } catch (err) {
      setError(extractErrorMessage(err))
      setDeleteTarget(null)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Reviews</h1>

      <div className="mt-6">
        {loading && <LoadingSpinner label="Loading reviews..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && reviews.length === 0 && <EmptyState title="No reviews yet" />}
        {!loading && !error && reviews.length > 0 && (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="card flex items-start justify-between gap-4 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-ink-900">{r.customer_name}</p>
                    <RatingStars rating={r.rating} />
                  </div>
                  <p className="text-sm text-stone-500">on <span className="font-medium">{r.package_name}</span></p>
                  {r.comment && <p className="mt-1 text-sm text-ink-700">{r.comment}</p>}
                  <p className="mt-1 text-xs text-stone-400">{new Date(r.created_at).toLocaleString()}</p>
                </div>
                <button onClick={() => setDeleteTarget(r)} className="text-xs font-semibold text-red-600 hover:underline">Delete</button>
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} hasNext={pageInfo.hasNext} hasPrev={pageInfo.hasPrev} onPageChange={setPage} />
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete review?"
        message="This will permanently remove this review."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
