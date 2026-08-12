const STEPS = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Completed' },
]

export default function OrderStatusTimeline({ status, history = [] }) {
  if (status === 'cancelled') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
        This order was cancelled.
      </div>
    )
  }

  const currentIndex = STEPS.findIndex((s) => s.key === status)

  const historyFor = (key) => history.find((h) => h.status === key)

  return (
    <div className="flex flex-col gap-0">
      {STEPS.map((step, idx) => {
        const done = idx <= currentIndex
        const isLast = idx === STEPS.length - 1
        const entry = historyFor(step.key)
        return (
          <div key={step.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  done ? 'border-brand-600 bg-brand-600 text-white' : 'border-stone-300 bg-white text-stone-400'
                }`}
              >
                {done ? '✓' : idx + 1}
              </div>
              {!isLast && <div className={`w-0.5 flex-1 ${idx < currentIndex ? 'bg-brand-600' : 'bg-stone-200'}`} style={{ minHeight: '2.5rem' }} />}
            </div>
            <div className="pb-8">
              <p className={`text-sm font-semibold ${done ? 'text-ink-900' : 'text-stone-400'}`}>{step.label}</p>
              {entry && (
                <p className="text-xs text-stone-500">
                  {new Date(entry.changed_at).toLocaleString()}{entry.note ? ` — ${entry.note}` : ''}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
