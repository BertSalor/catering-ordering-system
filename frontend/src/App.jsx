import { Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import AdminLayout from './components/layout/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'

import Home from './pages/Home'
import Register from './pages/Register'
import Login from './pages/Login'
import Packages from './pages/Packages'
import PackageDetails from './pages/PackageDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Payment from './pages/Payment'
import MyOrders from './pages/MyOrders'
import OrderDetails from './pages/OrderDetails'
import OrderTracking from './pages/OrderTracking'
import Reviews from './pages/Reviews'
import Profile from './pages/Profile'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminPackages from './pages/admin/AdminPackages'
import AdminCategories from './pages/admin/AdminCategories'
import AdminMenuItems from './pages/admin/AdminMenuItems'
import AdminOrders from './pages/admin/AdminOrders'
import AdminPayments from './pages/admin/AdminPayments'
import AdminCustomers from './pages/admin/AdminCustomers'
import AdminReviews from './pages/admin/AdminReviews'
import AdminReports from './pages/admin/AdminReports'

function StorefrontLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}

function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-brand-600">404</p>
      <h1 className="mt-2 text-xl font-semibold text-ink-900">Page not found</h1>
      <p className="mt-1 text-sm text-stone-500">The page you're looking for doesn't exist.</p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Storefront (customer-facing) */}
      <Route path="/" element={<StorefrontLayout><Home /></StorefrontLayout>} />
      <Route path="/register" element={<StorefrontLayout><Register /></StorefrontLayout>} />
      <Route path="/login" element={<StorefrontLayout><Login /></StorefrontLayout>} />
      <Route path="/packages" element={<StorefrontLayout><Packages /></StorefrontLayout>} />
      <Route path="/packages/:id" element={<StorefrontLayout><PackageDetails /></StorefrontLayout>} />

      <Route path="/cart" element={<StorefrontLayout><ProtectedRoute><Cart /></ProtectedRoute></StorefrontLayout>} />
      <Route path="/checkout" element={<StorefrontLayout><ProtectedRoute><Checkout /></ProtectedRoute></StorefrontLayout>} />
      <Route path="/payment/:orderId" element={<StorefrontLayout><ProtectedRoute><Payment /></ProtectedRoute></StorefrontLayout>} />
      <Route path="/my-orders" element={<StorefrontLayout><ProtectedRoute><MyOrders /></ProtectedRoute></StorefrontLayout>} />
      <Route path="/orders/:id" element={<StorefrontLayout><ProtectedRoute><OrderDetails /></ProtectedRoute></StorefrontLayout>} />
      <Route path="/orders/:id/track" element={<StorefrontLayout><ProtectedRoute><OrderTracking /></ProtectedRoute></StorefrontLayout>} />
      <Route path="/reviews" element={<StorefrontLayout><ProtectedRoute><Reviews /></ProtectedRoute></StorefrontLayout>} />
      <Route path="/profile" element={<StorefrontLayout><ProtectedRoute><Profile /></ProtectedRoute></StorefrontLayout>} />

      {/* Admin */}
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="packages" element={<AdminPackages />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="menu-items" element={<AdminMenuItems />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      <Route path="*" element={<StorefrontLayout><NotFound /></StorefrontLayout>} />
    </Routes>
  )
}
