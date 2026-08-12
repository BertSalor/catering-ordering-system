import { useEffect, useState } from 'react'
import paymentService from '../../services/paymentService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { extractErrorMessage } from '../../services/api'

const MEDIA_URL = import.meta.env.VITE_MEDIA_URL || 'http://127.0.0.1:8000'

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageInfo, setPageInfo] = useState({ hasNext: false, hasPrev: false })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [previewImage, setPreviewImage] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectNote, setRejectNote] = useState('')
  const [processing, setProcessing] = useState(null)

  const load = () => {
    setLoading(true)
    const params = { page, ordering: '-created_at' }
    if (status) params.status = status
    paymentService.list(params)
      .then((res) => {
        setPayments(res.data?.results || res.data || [])
        setPageInfo({ hasNext: !!res.data?.next, hasPrev: !!res.data?.previous })
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [status, page])

  const handleVerify = async (payment) => {
    setProcessing(payment.id)
    try {
      await paymentService.verify(payment.id, 'verified')
      load()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async () => {
    setProcessing(rejectTarget.id)
    try {
      await paymentService.verify(rejectTarget.id, 'rejected', rejectNote)
      setRejectTarget(null)
      setRejectNote('')
      load()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setProcessing(null)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Payments</h1>

      <div className="mt-4 flex gap-3">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="input-field max-w-[180px] text-sm">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="mt-6">
        {loading && <LoadingSpinner label="Loading payments..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && payments.length === 0 && <EmptyState title="No payments found" />}
        {!loading && !error && payments.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-left text-xs uppercase text-stone-500">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Receipt</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-ink-800">{p.order_number}</td>
                    <td className="px-4 py-3 text-stone-600">{p.customer_name}</td>
                    <td className="px-4 py-3 font-medium text-ink-800">₱{Number(p.amount).toLocaleString()}</td>
                    <td className="px-4 py-3 capitalize text-stone-500">{p.method.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-stone-500">{p.reference_number || '—'}</td>
                    <td className="px-4 py-3">
                      {p.receipt_image ? (
                        <button onClick={() => setPreviewImage(p.receipt_image.startsWith('http') ? p.receipt_image : `${MEDIA_URL}${p.receipt_image}`)} className="text-xs font-semibold text-brand-700 hover:underline">View</button>
                      ) : <span className="text-xs text-stone-400">None</span>}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-right">
                      {p.status === 'pending' ? (
                        <div className="flex justify-end gap-2">
                          <button disabled={processing === p.id} onClick={() => handleVerify(p)} className="btn-primary px-3 py-1.5 text-xs">Verify</button>
                          <button disabled={processing === p.id} onClick={() => setRejectTarget(p)} className="btn-danger px-3 py-1.5 text-xs">Reject</button>
                        </div>
                      ) : <span className="text-xs text-stone-400">{p.admin_note || 'No note'}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} hasNext={pageInfo.hasNext} hasPrev={pageInfo.hasPrev} onPageChange={setPage} />
      </div>

      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setPreviewImage(null)}>
          <img src={previewImage} alt="Payment receipt" className="max-h-[85vh] max-w-full rounded-xl shadow-xl" />
        </div>
      )}

      <ConfirmDialog
        open={!!rejectTarget}
        title="Reject this payment?"
        message={
          <div className="text-left">
            <p className="mb-2">Add an optional note explaining the rejection:</p>
            <textarea value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} className="input-field" rows={2} />
          </div>
        }
        confirmLabel="Reject Payment"
        danger
        onCancel={() => { setRejectTarget(null); setRejectNote('') }}
        onConfirm={handleReject}
      />
    </div>
  )
}
