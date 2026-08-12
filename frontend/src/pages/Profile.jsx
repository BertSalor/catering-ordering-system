import { useState } from 'react'
import useAuth from '../hooks/useAuth'
import authService from '../services/authService'
import { extractErrorMessage } from '../services/api'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    first_name: user?.first_name || '', last_name: user?.last_name || '',
    email: user?.email || '', phone_number: user?.phone_number || '', address: user?.address || '',
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMessage, setPwMessage] = useState('')
  const [pwError, setPwError] = useState('')

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const updated = await authService.updateProfile(form)
      updateUser(updated)
      setMessage('Profile updated successfully.')
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPwSaving(true)
    setPwMessage('')
    setPwError('')
    try {
      await authService.changePassword(pwForm)
      setPwMessage('Password changed successfully.')
      setPwForm({ old_password: '', new_password: '' })
    } catch (err) {
      setPwError(extractErrorMessage(err))
    } finally {
      setPwSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-ink-900">My Profile</h1>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-4 p-6">
        <h2 className="text-lg font-bold text-ink-900">Account Information</h2>
        {message && <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}
        {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">First name</label>
            <input name="first_name" value={form.first_name} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="label-field">Last name</label>
            <input name="last_name" value={form.last_name} onChange={handleChange} className="input-field" />
          </div>
        </div>
        <div>
          <label className="label-field">Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" />
        </div>
        <div>
          <label className="label-field">Phone number</label>
          <input name="phone_number" value={form.phone_number} onChange={handleChange} className="input-field" />
        </div>
        <div>
          <label className="label-field">Address</label>
          <input name="address" value={form.address} onChange={handleChange} className="input-field" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5">{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>

      <form onSubmit={handlePasswordChange} className="card mt-6 space-y-4 p-6">
        <h2 className="text-lg font-bold text-ink-900">Change Password</h2>
        {pwMessage && <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{pwMessage}</p>}
        {pwError && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{pwError}</p>}
        <div>
          <label className="label-field">Current password</label>
          <input type="password" value={pwForm.old_password} onChange={(e) => setPwForm((f) => ({ ...f, old_password: e.target.value }))} className="input-field" required />
        </div>
        <div>
          <label className="label-field">New password</label>
          <input type="password" value={pwForm.new_password} onChange={(e) => setPwForm((f) => ({ ...f, new_password: e.target.value }))} className="input-field" required minLength={8} />
        </div>
        <button type="submit" disabled={pwSaving} className="btn-secondary px-6 py-2.5">{pwSaving ? 'Updating...' : 'Update Password'}</button>
      </form>
    </div>
  )
}
