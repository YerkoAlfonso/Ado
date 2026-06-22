import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'

const emptyForm = { code: '', title: '', description: '', order: 1, options: [{ value: 0, label: '' }] }

export default function QuestionForm({ question, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (question) {
      setForm({
        code: question.code || '',
        title: question.title || '',
        description: question.description || '',
        order: question.order || 1,
        options: question.options.length > 0 ? question.options : [{ value: 0, label: '' }]
      })
    } else {
      setForm(emptyForm)
    }
  }, [question])

  const handleSubmit = e => {
    e.preventDefault()
    if (!form.code.trim() || !form.title.trim()) return
    if (form.options.some(o => !o.label.trim())) return
    onSubmit(form)
  }

  const addOption = () => {
    const nextValue = form.options.length > 0
      ? Math.max(...form.options.map(o => o.value)) + 1
      : 0
    setForm(f => ({ ...f, options: [...f.options, { value: nextValue, label: '' }] }))
  }

  const removeOption = idx => {
    if (form.options.length <= 1) return
    setForm(f => ({ ...f, options: f.options.filter((_, i) => i !== idx) }))
  }

  const updateOption = (idx, field, val) => {
    setForm(f => ({
      ...f,
      options: f.options.map((o, i) => i === idx ? { ...o, [field]: val } : o)
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-3">
        <div className="w-24">
          <label className="block text-sm font-medium text-gray-700 mb-1">Código *</label>
          <input
            type="text" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
          <input
            type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <div className="w-20">
          <label className="block text-sm font-medium text-gray-700 mb-1">Orden</label>
          <input
            type="number" min="1" value={form.order} onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 1 }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción (texto largo)</label>
        <textarea
          rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">Opciones de respuesta</label>
          <button type="button" onClick={addOption} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium">
            <Plus size={14} /> Agregar opción
          </button>
        </div>
        <div className="space-y-2">
          {form.options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-xs font-mono text-gray-400 w-6">{opt.value}=</span>
              <input
                type="text" value={opt.label} placeholder="Texto de la opción..."
                onChange={e => updateOption(idx, 'label', e.target.value)}
                className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
              {form.options.length > 1 && (
                <button type="button" onClick={() => removeOption(idx)} className="p-1 text-gray-400 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancelar
        </button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
          {question ? 'Actualizar' : 'Agregar'} Pregunta
        </button>
      </div>
    </form>
  )
}
