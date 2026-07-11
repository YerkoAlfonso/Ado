import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, ArrowLeft, X } from 'lucide-react'
import Modal from '../components/layout/Modal'
import anamnesisService from '../services/anamnesisService'

const questionTypes = [
  { value: 'text', label: 'Texto corto' },
  { value: 'textarea', label: 'Texto largo' },
  { value: 'number', label: 'Número' },
  { value: 'select', label: 'Selección única' },
  { value: 'date', label: 'Fecha' },
  { value: 'boolean', label: 'Sí/No' }
]

export default function AnamnesisTemplateBuilderPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [template, setTemplate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [tab, setTab] = useState('bank')
  const [bankQuestions, setBankQuestions] = useState([])
  const [selectedBankIds, setSelectedBankIds] = useState({})
  const [batchOrder, setBatchOrder] = useState(1)
  const [batchRequired, setBatchRequired] = useState(false)
  const [newQuestionForm, setNewQuestionForm] = useState({
    label: '', description: '', type: 'text', options: [{ value: '', label: '' }]
  })

  const loadTemplate = async () => {
    const t = await anamnesisService.getTemplateById(id)
    if (!t) { navigate('/anamnesis/templates'); return }
    setTemplate(t)
    setLoading(false)
  }

  useEffect(() => { loadTemplate() }, [id])

  const handleRemoveQuestion = async (questionId) => {
    if (window.confirm('¿Quitar esta pregunta de la plantilla?')) {
      await anamnesisService.removeQuestionFromTemplate(id, questionId)
      loadTemplate()
    }
  }

  const openAddModal = async () => {
    const all = await anamnesisService.getAllQuestions()
    const assignedIds = new Set(template.questions.map(q => q.questionId))
    const available = all.filter(q => !assignedIds.has(q.id))
    setBankQuestions(available)
    setSelectedBankIds({})
    setBatchOrder((template.questions.length || 0) + 1)
    setBatchRequired(false)
    setNewQuestionForm({ label: '', description: '', type: 'text', options: [{ value: '', label: '' }] })
    setTab('bank')
    setAddModalOpen(true)
  }

  const toggleBankSelect = (qId) => {
    setSelectedBankIds(prev => ({ ...prev, [qId]: !prev[qId] }))
  }

  const handleAssignFromBank = async () => {
    const selected = Object.entries(selectedBankIds).filter(([, v]) => v).map(([qId]) => qId)
    if (selected.length === 0) return
    const items = selected.map((qId, i) => ({
      questionId: qId,
      order: batchOrder + i,
      required: batchRequired
    }))
    await anamnesisService.assignQuestionsToTemplate(id, { questions: items })
    setAddModalOpen(false)
    loadTemplate()
  }

  const handleCreateAndAssign = async (e) => {
    e.preventDefault()
    if (!newQuestionForm.label.trim()) return
    const created = await anamnesisService.createQuestion({
      ...newQuestionForm,
      options: newQuestionForm.type === 'select' ? newQuestionForm.options : []
    })
    await anamnesisService.assignQuestionsToTemplate(id, {
      questions: [{
        questionId: created.id,
        order: (template.questions.length || 0) + 1,
        required: false
      }]
    })
    setAddModalOpen(false)
    loadTemplate()
  }

  const setNQF = field => e => setNewQuestionForm(f => ({ ...f, [field]: e.target.value }))
  const setOption = (idx, field) => e => {
    const opts = [...newQuestionForm.options]
    opts[idx] = { ...opts[idx], [field]: e.target.value }
    setNewQuestionForm(f => ({ ...f, options: opts }))
  }
  const addOption = () => setNewQuestionForm(f => ({ ...f, options: [...f.options, { value: '', label: '' }] }))
  const removeOption = (idx) => {
    if (newQuestionForm.options.length <= 1) return
    setNewQuestionForm(f => ({ ...f, options: f.options.filter((_, i) => i !== idx) }))
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  return (
    <div>
      <button onClick={() => navigate('/anamnesis/templates')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={16} /> Volver a plantillas
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{template.name}</h2>
            <p className="text-sm text-gray-500 mt-1">{template.description}</p>
            <p className="text-xs text-gray-400 mt-1">{template.questions.length} preguntas</p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium shrink-0"
          >
            <Plus size={18} />
            Agregar Pregunta
          </button>
        </div>
      </div>

      {template.questions.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <p>No hay preguntas asignadas. Agrega preguntas desde el banco o crea nuevas.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {template.questions
            .sort((a, b) => a.order - b.order)
            .map((q, idx) => {
              const typeLabel = questionTypes.find(t => t.value === q.type)?.label || q.type
              return (
                <div key={q.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start justify-between hover:shadow-sm transition-shadow">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-sm text-gray-400 font-mono mt-1">{idx + 1}.</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-gray-900">{q.label}</p>
                        {q.required && <span className="text-xs text-red-500">*</span>}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-600">{typeLabel}</span>
                        {q.description && <span className="truncate max-w-xs">{q.description}</span>}
                        {q.options.length > 0 && <span>{q.options.length} opciones</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0 ml-2">
                    <button onClick={() => handleRemoveQuestion(q.questionId)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
                      <X size={15} />
                    </button>
                  </div>
                </div>
              )
            })}
        </div>
      )}

      <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)} title="Agregar Pregunta">
        <div className="flex gap-1 mb-4 border-b border-gray-200">
          <button
            onClick={() => setTab('bank')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'bank' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Desde banco
          </button>
          <button
            onClick={() => setTab('new')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'new' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Nueva pregunta
          </button>
        </div>

        {tab === 'bank' ? (
          <div>
            {bankQuestions.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No hay preguntas disponibles en el banco.</p>
            ) : (
              <>
                <div className="max-h-64 overflow-y-auto space-y-2 mb-4">
                  {bankQuestions.map(q => {
                    const typeLabel = questionTypes.find(t => t.value === q.type)?.label || q.type
                    const isSelected = selectedBankIds[q.id]
                    return (
                      <label
                        key={q.id}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${isSelected ? 'border-emerald-400 bg-emerald-50' : 'border-gray-200 hover:bg-gray-50'}`}
                      >
                        <input type="checkbox" checked={!!isSelected} onChange={() => toggleBankSelect(q.id)} className="mt-1 rounded text-emerald-600" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{q.label}</p>
                          <span className="text-xs text-gray-400">{typeLabel}</span>
                        </div>
                      </label>
                    )
                  })}
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Orden inicial</label>
                    <input type="number" value={batchOrder} onChange={e => setBatchOrder(+e.target.value)} min={1}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Obligatorio</label>
                    <select value={batchRequired} onChange={e => setBatchRequired(e.target.value === 'true')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                      <option value={false}>No</option>
                      <option value={true}>Sí</option>
                    </select>
                  </div>
                </div>
                <button
                  onClick={handleAssignFromBank}
                  disabled={!Object.values(selectedBankIds).some(v => v)}
                  className="w-full px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                >
                  Asignar seleccionadas
                </button>
              </>
            )}
          </div>
        ) : (
          <form onSubmit={handleCreateAndAssign} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pregunta *</label>
              <input type="text" value={newQuestionForm.label} onChange={setNQF('label')} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea rows={2} value={newQuestionForm.description} onChange={setNQF('description')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
              <select value={newQuestionForm.type} onChange={setNQF('type')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="text">Texto corto</option>
                <option value="textarea">Texto largo</option>
                <option value="number">Número</option>
                <option value="select">Selección única</option>
                <option value="date">Fecha</option>
                <option value="boolean">Sí/No</option>
              </select>
            </div>
            {newQuestionForm.type === 'select' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Opciones</label>
                {newQuestionForm.options.map((opt, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input type="text" placeholder="Valor" value={opt.value} onChange={setOption(idx, 'value')}
                      className="w-1/3 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
                    <input type="text" placeholder="Etiqueta" value={opt.label} onChange={setOption(idx, 'label')}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
                    <button type="button" onClick={() => removeOption(idx)} className="p-2 text-red-400 hover:text-red-600">✕</button>
                  </div>
                ))}
                <button type="button" onClick={addOption} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">+ Agregar opción</button>
              </div>
            )}
            <button type="submit" className="w-full px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
              Crear y asignar a plantilla
            </button>
          </form>
        )}
      </Modal>
    </div>
  )
}
