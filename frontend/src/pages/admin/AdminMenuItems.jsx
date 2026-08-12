import { useEffect, useState } from 'react'
import packageService from '../../services/packageService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import StatusBadge from '../../components/common/StatusBadge'
import { extractErrorMessage } from '../../services/api'

const emptyForm = { package: '', name: '', description: '', category: '', quantity: '', status: 'active', image: null }

export default function AdminMenuItems() {
  const [items, setItems] = useState([])
  const [packages, setPackages] = useState([])
  const [filterPackage, setFilterPackage] = useState('')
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
    const params = { page_size: 200 }
    if (filterPackage) params.package = filterPackage
    packageService.listMenuItems(params)
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [filterPackage])
  useEffect(() => {
    packageService.list({ page_size: 200 }).then((res) => setPackages(res.data?.results || res.data || [])).catch(() => {})
  }, [])

  const packageName = (id) => packages.find((p) => p.id === id)?.name || `Package #${id}`

  const startCreate = () => { setEditingId(null); setForm({ ...emptyForm, package: filterPackage || '' }); setShowForm(true) }
  const startEdit = (item) => {
    setEditingId(item.id)
    setForm({ package: item.package, name: item.name, description: item.description, category: item.category, quantity: item.quantity, status: item.status, image: null })
    setShowForm(true)
  }
  const closeForm = () => { setShowForm(false); setEditingId(null); setForm(emptyForm); setFormError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.package) { setFormError('Please select a package.'); return }
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('package', form.package)
      fd.append('name', form.name)
      fd.append('description', form.description)
      fd.append('category', form.category)
      fd.append('quantity', form.quantity)
      fd.append('status', form.status)
      if (form.image) fd.append('image', form.image)

      if (editingId) await packageService.updateMenuItem(editingId, fd)
      else await packageService.createMenuItem(fd)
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
      await packageService.removeMenuItem(deleteTarget.id)
      setDeleteTarget(null)
      load()
    } catch (err) {
      setError(extractErrorMessage(err))
      setDeleteTarget(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-900">Menu Items</h1>
        <div className="flex gap-2">
          <select value={filterPackage} onChange={(e) => setFilterPackage(e.target.value)} className="input-field text-sm">
            <option value="">All Packages</option>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={startCreate} className="btn-primary px-4 py-2 text-sm">+ Add Menu Item</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
          <h2 className="font-semibold text-ink-900">{editingId ? 'Edit Menu Item' : 'New Menu Item'}</h2>
          {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{formError}</p>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Package</label>
              <select value={form.package} onChange={(e) => setForm((f) => ({ ...f, package: e.target.value }))} className="input-field" required>
                <option value="">Select a package</option>
                {packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Item Category</label>
              <input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input-field" placeholder="Appetizer, Main Course, Dessert..." />
            </div>
          </div>
          <div>
            <label className="label-field">Name</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field" required />
          </div>
          <div>
            <label className="label-field">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-field" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Quantity / Serving Note</label>
              <input value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))} className="input-field" placeholder='e.g. "serves 50 pax"' />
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
            <label className="label-field">Image</label>
            <input type="file" accept="image/*" onChange={(e) => setForm((f) => ({ ...f, image: e.target.files?.[0] || null }))} className="block text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 text-sm">{saving ? 'Saving...' : editingId ? 'Update Item' : 'Create Item'}</button>
            <button type="button" onClick={closeForm} className="btn-secondary px-6 py-2.5 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="mt-6">
        {loading && <LoadingSpinner label="Loading menu items..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && items.length === 0 && <EmptyState title="No menu items yet" />}
        {!loading && !error && items.length > 0 && (
          <div className="card divide-y divide-stone-100">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-ink-900">{item.name} <span className="text-xs font-normal text-stone-400">({packageName(item.package)})</span></p>
                  <p className="text-xs text-stone-500">{item.category || 'Uncategorized'} {item.quantity && `· ${item.quantity}`}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <button onClick={() => startEdit(item)} className="btn-secondary px-3 py-1.5 text-xs">Edit</button>
                  <button onClick={() => setDeleteTarget(item)} className="text-xs font-semibold text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete menu item?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
