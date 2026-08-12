export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-ink-900 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-lg font-display font-bold text-white">S</span>
            <span className="font-display text-xl font-bold text-white">Savory Events</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-stone-400">
            Full-service catering for weddings, corporate events, birthdays and every occasion worth celebrating.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-stone-400">
            <li>Catering Packages</li>
            <li>How Ordering Works</li>
            <li>Track Your Order</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-stone-400">
            <li>Cebu City, Philippines</li>
            <li>hello@savoryevents.example</li>
            <li>+63 900 000 0000</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} Savory Events Catering. All rights reserved.
      </div>
    </footer>
  )
}
