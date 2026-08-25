import { useState, useEffect } from 'react'

const emptyForm = { name: '', description: '', classificationTableId: '' }

export default function TestForm({ test, tables = [], onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (test) {
      setForm({
        name: test.name || '',
        description: test.description || '',
        classificationTableId: test.classificationTableId || ''
      })
    } else {
      setForm(emptyForm)
    }
  }, [test])

  const handleSubmit = e => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSubmit({
      ...form,
      classificationTableId: form.classificationTableId || null
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
        <input
          type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
        <textarea
          rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tabla de Clasificación</label>
        <select
          value={form.classificationTableId}
          onChange={e => setForm(f => ({ ...f, classificationTableId: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
        >
          <option value="">Sin clasificación</option>
          {tables.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <p className="text-xs text-gray-400 mt-1">La clasificación se sugerirá según el puntaje total usando esta tabla.</p>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancelar
        </button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
          {test ? 'Actualizar' : 'Crear'} Prueba
        </button>
      </div>
    </form>
  )
}
