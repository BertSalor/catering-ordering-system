import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { extractErrorMessage } from '../services/api'

const initialForm = {
  username: '', email: '', first_name: '', last_name: '',
  phone_number: '', address: '', password: '', password2: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.password2) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await register(form)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-center text-2xl font-bold text-ink-900">Create your account</h1>
      <p className="mt-1 text-center text-sm text-stone-500">Sign up to start ordering catering for your events.</p>

      {success && (
        <div className="mt-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          Account created! Redirecting you to login...
        </div>
      )}
      {error && <div className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">First name</label>
            <input name="first_name" value={form.first_name} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="label-field">Last name</label>
            <input name="last_name" value={form.last_name} onChange={handleChange} className="input-field" required />
          </div>
        </div>
        <div>
          <label className="label-field">Username</label>
          <input name="username" value={form.username} onChange={handleChange} className="input-field" required />
        </div>
        <div>
          <label className="label-field">Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" required />
        </div>
        <div>
          <label className="label-field">Phone number</label>
          <input name="phone_number" value={form.phone_number} onChange={handleChange} className="input-field" placeholder="09xx xxx xxxx" />
        </div>
        <div>
          <label className="label-field">Address</label>
          <input name="address" value={form.address} onChange={handleChange} className="input-field" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" required minLength={8} />
          </div>
          <div>
            <label className="label-field">Confirm password</label>
            <input type="password" name="password2" value={form.password2} onChange={handleChange} className="input-field" required minLength={8} />
          </div>
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-500">
        Already have an account? <Link to="/login" className="font-semibold text-brand-700 hover:underline">Log in</Link>
      </p>
    </div>
  )
}
