export default function LoadingSpinner({ label = 'Loading...', fullPage = false }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-stone-500">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-stone-200 border-t-brand-600" />
      <p className="text-sm">{label}</p>
    </div>
  )
  if (fullPage) {
    return <div className="flex min-h-[60vh] items-center justify-center">{spinner}</div>
  }
  return spinner
}
