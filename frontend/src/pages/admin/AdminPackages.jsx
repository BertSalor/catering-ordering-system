import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import packageService from '../../services/packageService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import StatusBadge from '../../components/common/StatusBadge'
import { resolveImage, FALLBACK_IMAGE } from '../../components/PackageCard'
import { extractErrorMessage } from '../../services/api'

const emptyForm = { name: '', description: '', category: '', price: '', guest_capacity: '', status: 'active', image: null }

export default function AdminPackages() {
  const [packages, setPackages] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => {
    setLoading(true)
    packageService.list({ page_size: 100, ordering: '-created_at' })
      .then((res) => setPackages(res.data?.results || res.data || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])
  useEffect(() => {
    packageService.listCategories().then((res) => setCategories(res.data?.results || res.data || [])).catch(() => {})
  }, [])

  const startCreate = () => { setEditingId(null); setForm(emptyForm); setShowForm(true) }
  const startEdit = (pkg) => {
    setEditingId(pkg.id)
    setForm({
      name: pkg.name, description: pkg.description, category: pkg.category || '',
      price: pkg.price, guest_capacity: pkg.guest_capacity, status: pkg.status, image: null,
    })
    setShowForm(true)
  }
  const closeForm = () => { setShowForm(false); setEditingId(null); setForm(emptyForm); setFormError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('description', form.description)
      if (form.category) fd.append('category', form.category)
      fd.append('price', form.price)
      fd.append('guest_capacity', form.guest_capacity)
      fd.append('status', form.status)
      if (form.image) fd.append('image', form.image)

      if (editingId) await packageService.update(editingId, fd)
      else await packageService.create(fd)
      closeForm()
      load()
    } catch (err) {
      setFormError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await packageService.remove(deleteTarget.id)
      setDeleteTarget(null)
      load()
    } catch (err) {
      setError(extractErrorMessage(err))
      setDeleteTarget(null)
    }
  }

  const toggleStatus = async (pkg) => {
    const fd = new FormData()
    fd.append('status', pkg.status === 'active' ? 'inactive' : 'active')
    await packageService.update(pkg.id, fd)
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-900">Catering Packages</h1>
        <button onClick={startCreate} className="btn-primary px-4 py-2 text-sm">+ Add Package</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
          <h2 className="font-semibold text-ink-900">{editingId ? 'Edit Package' : 'New Package'}</h2>
          {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{formError}</p>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Name</label>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="label-field">Category</label>
              <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input-field">
                <option value="">No category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label-field">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-field" rows={3} required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-field">Price (₱)</label>
              <input type="number" step="0.01" min="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="label-field">Guest Capacity</label>
              <input type="number" min="1" value={form.guest_capacity} onChange={(e) => setForm((f) => ({ ...f, guest_capacity: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="label-field">Status</label>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="input-field">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-field">Image {editingId && '(leave blank to keep current)'}</label>
            <input type="file" accept="image/*" onChange={(e) => setForm((f) => ({ ...f, image: e.target.files?.[0] || null }))} className="block text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 text-sm">{saving ? 'Saving...' : editingId ? 'Update Package' : 'Create Package'}</button>
            <button type="button" onClick={closeForm} className="btn-secondary px-6 py-2.5 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="mt-6">
        {loading && <LoadingSpinner label="Loading packages..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && packages.length === 0 && <EmptyState title="No packages yet" action={<button onClick={startCreate} className="btn-primary px-4 py-2 text-sm">Add your first package</button>} />}
        {!loading && !error && packages.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-left text-xs uppercase text-stone-500">
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {packages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td className="flex items-center gap-3 px-4 py-3">
                      <img src={resolveImage(pkg.image)} alt={pkg.name} className="h-10 w-10 rounded-lg object-cover" onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }} />
                      <Link to={`/packages/${pkg.id}`} className="font-medium text-ink-800 hover:text-brand-700">{pkg.name}</Link>
                    </td>
                    <td className="px-4 py-3 text-stone-500">{pkg.category_name || '—'}</td>
                    <td className="px-4 py-3 font-medium text-ink-800">₱{Number(pkg.price).toLocaleString()}</td>
                    <td className="px-4 py-3 text-stone-500">{pkg.guest_capacity} pax</td>
                    <td className="px-4 py-3"><StatusBadge status={pkg.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => toggleStatus(pkg)} className="btn-secondary px-3 py-1.5 text-xs">{pkg.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                        <button onClick={() => startEdit(pkg)} className="btn-secondary px-3 py-1.5 text-xs">Edit</button>
                        <button onClick={() => setDeleteTarget(pkg)} className="text-xs font-semibold text-red-600 hover:underline">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete package?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
