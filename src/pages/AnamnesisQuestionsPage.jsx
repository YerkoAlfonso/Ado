import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Search, HelpCircle } from 'lucide-react'
import Modal from '../components/layout/Modal'
import anamnesisService from '../services/anamnesisService'
import { useToast } from '../components/ui/Toast'

const questionTypes = [
  { value: 'text', label: 'Texto corto' },
  { value: 'textarea', label: 'Texto largo' },
  { value: 'number', label: 'Número' },
  { value: 'select', label: 'Selección única' },
  { value: 'date', label: 'Fecha' },
  { value: 'boolean', label: 'Sí/No' }
]

export default function AnamnesisQuestionsPage() {
  const toast = useToast()
  const [questions, setQuestions] = useState([])
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState(null)

  const load = async () => setQuestions(await anamnesisService.getAllQuestions())
  useEffect(() => { load() }, [])

  const handleNew = () => {
    setEditingQuestion(null)
    setModalOpen(true)
  }

  const handleEdit = (q) => {
    setEditingQuestion(q)
    setModalOpen(true)
  }

  const handleSubmit = async (data) => {
    try {
      if (editingQuestion) {
        await anamnesisService.updateQuestion(editingQuestion.id, data)
        toast.success('Pregunta actualizada correctamente.')
      } else {
        await anamnesisService.createQuestion(data)
        toast.success('Pregunta creada correctamente.')
      }
      setModalOpen(false)
      setEditingQuestion(null)
      load()
    } catch {
      toast.error('No se pudo guardar la pregunta.')
    }
  }

  const handleDelete = async (q) => {
    if (window.confirm(`¿Eliminar la pregunta "${q.label}"?\nSe desasignará de todas las plantillas.`)) {
      try {
        await anamnesisService.deleteQuestion(q.id)
        toast.success('Pregunta eliminada correctamente.')
        load()
      } catch {
        toast.error('No se pudo eliminar la pregunta.')
      }
    }
  }

  const filtered = questions.filter(q =>
    q.label.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Banco de Preguntas</h2>
        <button
          onClick={handleNew}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
        >
          <Plus size={18} />
          Nueva Pregunta
        </button>
      </div>

      <div className="relative w-full sm:w-72 mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text" placeholder="Buscar pregunta..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <HelpCircle className="mx-auto mb-3" size={48} />
          <p>No hay preguntas. Crea la primera para comenzar.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(q => {
            const typeLabel = questionTypes.find(t => t.value === q.type)?.label || q.type
            return (
              <div key={q.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start justify-between hover:shadow-sm transition-shadow">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-gray-900">{q.label}</p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600">{typeLabel}</span>
                    {q.options.length > 0 && (
                      <span className="text-xs text-gray-400">{q.options.length} opciones</span>
                    )}
                  </div>
                  {q.templates.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {q.templates.map(t => (
                        <span key={t.templateId} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-indigo-50 text-indigo-600 border border-indigo-100">
                          {t.templateName}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-amber-500 mt-1">Sin asignar a ninguna plantilla</p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0 ml-2">
                  <button onClick={() => handleEdit(q)} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDelete(q)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditingQuestion(null) }} title={editingQuestion ? 'Editar Pregunta' : 'Nueva Pregunta'}>
        <QuestionForm question={editingQuestion} onSubmit={handleSubmit} onCancel={() => { setModalOpen(false); setEditingQuestion(null) }} />
      </Modal>
    </div>
  )
}

function QuestionForm({ question, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    label: '',
    description: '',
    type: 'text',
    options: [{ value: '', label: '' }]
  })

  useEffect(() => {
    if (question) {
      setForm({
        label: question.label || '',
        description: question.description || '',
        type: question.type || 'text',
        options: question.options.length > 0
          ? question.options.map(o => ({ value: o.value, label: o.label }))
          : [{ value: '', label: '' }]
      })
    } else {
      setForm({ label: '', description: '', type: 'text', options: [{ value: '', label: '' }] })
    }
  }, [question])

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }))

  const setOption = (idx, field) => e => {
    const opts = [...form.options]
    opts[idx] = { ...opts[idx], [field]: e.target.value }
    setForm(f => ({ ...f, options: opts }))
  }

  const addOption = () => setForm(f => ({ ...f, options: [...f.options, { value: '', label: '' }] }))
  const removeOption = (idx) => {
    if (form.options.length <= 1) return
    setForm(f => ({ ...f, options: f.options.filter((_, i) => i !== idx) }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.label.trim()) return
    const data = { ...form }
    if (data.type !== 'select') data.options = []
    onSubmit(data)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Pregunta *</label>
        <input
          type="text" value={form.label} onChange={set('label')} required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
        <textarea
          rows={2} value={form.description} onChange={set('description')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
        <select
          value={form.type} onChange={set('type')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
        >
          <option value="text">Texto corto</option>
          <option value="textarea">Texto largo</option>
          <option value="number">Número</option>
          <option value="select">Selección única</option>
          <option value="date">Fecha</option>
          <option value="boolean">Sí/No</option>
        </select>
      </div>

      {form.type === 'select' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Opciones</label>
          {form.options.map((opt, idx) => (
            <div key={idx} className="flex gap-2 mb-2">
              <input
                type="text" placeholder="Valor" value={opt.value} onChange={setOption(idx, 'value')}
                className="w-1/3 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="text" placeholder="Etiqueta" value={opt.label} onChange={setOption(idx, 'label')}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button type="button" onClick={() => removeOption(idx)} className="p-2 text-red-400 hover:text-red-600">✕</button>
            </div>
          ))}
          <button type="button" onClick={addOption} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
            + Agregar opción
          </button>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancelar
        </button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
          {question ? 'Actualizar' : 'Crear'} Pregunta
        </button>
      </div>
    </form>
  )
}
