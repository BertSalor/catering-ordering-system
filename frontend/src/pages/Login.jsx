import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { extractErrorMessage } from '../services/api'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(username, password)
      const redirectTo = location.state?.from?.pathname
      if (redirectTo) navigate(redirectTo)
      else if (user.role === 'admin') navigate('/admin')
      else navigate('/')
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center px-4 py-12">
      <h1 className="text-center text-2xl font-bold text-ink-900">Welcome back</h1>
      <p className="mt-1 text-center text-sm text-stone-500">Log in to manage your catering orders.</p>

      {error && <div className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="label-field">Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="input-field" required autoFocus />
        </div>
        <div>
          <label className="label-field">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" required />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          {submitting ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-500">
        Don't have an account? <Link to="/register" className="font-semibold text-brand-700 hover:underline">Sign up</Link>
      </p>
    </div>
  )
}
