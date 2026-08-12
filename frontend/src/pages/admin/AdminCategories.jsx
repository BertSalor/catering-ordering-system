import { useEffect, useState } from 'react'
import packageService from '../../services/packageService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ErrorMessage from '../../components/common/ErrorMessage'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { extractErrorMessage } from '../../services/api'

const emptyForm = { name: '', description: '' }

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = () => {
    setLoading(true)
    packageService.listCategories()
      .then((res) => setCategories(res.data?.results || res.data || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const startEdit = (cat) => { setEditingId(cat.id); setForm({ name: cat.name, description: cat.description }) }
  const cancelEdit = () => { setEditingId(null); setForm(emptyForm) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      if (editingId) await packageService.updateCategory(editingId, form)
      else await packageService.createCategory(form)
      cancelEdit()
      load()
    } catch (err) {
      setFormError(extractErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await packageService.removeCategory(deleteTarget.id)
      setDeleteTarget(null)
      load()
    } catch (err) {
      setError(extractErrorMessage(err))
      setDeleteTarget(null)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink-900">Categories</h1>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-3 p-5 lg:col-span-1">
          <h2 className="font-semibold text-ink-900">{editingId ? 'Edit Category' : 'New Category'}</h2>
          {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{formError}</p>}
          <div>
            <label className="label-field">Name</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field" required />
          </div>
          <div>
            <label className="label-field">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-field" rows={3} />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1 py-2 text-sm">{saving ? 'Saving...' : editingId ? 'Update' : 'Create'}</button>
            {editingId && <button type="button" onClick={cancelEdit} className="btn-secondary px-4 py-2 text-sm">Cancel</button>}
          </div>
        </form>

        <div className="lg:col-span-2">
          {loading && <LoadingSpinner label="Loading categories..." />}
          {!loading && error && <ErrorMessage message={error} onRetry={load} />}
          {!loading && !error && categories.length === 0 && <EmptyState title="No categories yet" />}
          {!loading && !error && categories.length > 0 && (
            <div className="card divide-y divide-stone-200">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium text-ink-900">{cat.name}</p>
                    <p className="text-xs text-stone-500">{cat.description || 'No description'} · {cat.package_count} package(s)</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(cat)} className="btn-secondary px-3 py-1.5 text-xs">Edit</button>
                    <button onClick={() => setDeleteTarget(cat)} className="text-xs font-semibold text-red-600 hover:underline">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete category?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Packages using it will keep their other data but lose this category.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
