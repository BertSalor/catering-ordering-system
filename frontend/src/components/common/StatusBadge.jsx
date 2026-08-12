const STYLES = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-indigo-100 text-indigo-700',
  ready: 'bg-teal-100 text-teal-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  verified: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  unpaid: 'bg-stone-100 text-stone-600',
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-stone-200 text-stone-600',
}

export default function StatusBadge({ status }) {
  const style = STYLES[status] || 'bg-stone-100 text-stone-600'
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${style}`}>
      {status?.replace('_', ' ')}
    </span>
  )
}
