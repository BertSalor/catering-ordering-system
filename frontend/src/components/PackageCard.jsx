import { Link } from 'react-router-dom'
import RatingStars from './common/RatingStars'

const MEDIA_URL = import.meta.env.VITE_MEDIA_URL || 'http://127.0.0.1:8000'
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80'

function resolveImage(image) {
  if (!image) return FALLBACK_IMAGE
  if (image.startsWith('http')) return image
  return `${MEDIA_URL}${image}`
}

export default function PackageCard({ pkg }) {
  return (
    <Link
      to={`/packages/${pkg.id}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative h-48 w-full overflow-hidden bg-stone-100">
        <img
          src={resolveImage(pkg.image)}
          alt={pkg.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
        />
        {pkg.category_name && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
            {pkg.category_name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-semibold text-ink-900 group-hover:text-brand-700">{pkg.name}</h3>
        <p className="line-clamp-2 text-sm text-stone-500">{pkg.description}</p>
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <RatingStars rating={pkg.average_rating} />
          <span>({pkg.review_count})</span>
          <span className="ml-auto flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
            up to {pkg.guest_capacity} pax
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-xl font-bold text-brand-700">₱{Number(pkg.price).toLocaleString()}</span>
          <span className="btn-primary px-4 py-2 text-xs">View Package</span>
        </div>
      </div>
    </Link>
  )
}

export { resolveImage, FALLBACK_IMAGE }
