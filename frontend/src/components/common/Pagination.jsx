export default function Pagination({ page, hasNext, hasPrev, onPageChange }) {
  if (!hasNext && !hasPrev) return null
  return (
    <div className="flex items-center justify-center gap-3 py-6">
      <button className="btn-secondary" disabled={!hasPrev} onClick={() => onPageChange(page - 1)}>Previous</button>
      <span className="text-sm text-stone-500">Page {page}</span>
      <button className="btn-secondary" disabled={!hasNext} onClick={() => onPageChange(page + 1)}>Next</button>
    </div>
  )
}
