import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, ArrowLeft, X, Layers, ChevronDown } from 'lucide-react'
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

const normalize = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export default function AnamnesisTemplateBuilderPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [template, setTemplate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [tab, setTab] = useState('bank')
  const [bankQuestions, setBankQuestions] = useState([])
  const [bankSearch, setBankSearch] = useState('')
  const [selectedBankIds, setSelectedBankIds] = useState({})
  const [batchOrder, setBatchOrder] = useState(1)
  const [targetModule, setTargetModule] = useState('')
  const [moduleModalOpen, setModuleModalOpen] = useState(false)
  const [editingModule, setEditingModule] = useState(null)
  const [collapsedModules, setCollapsedModules] = useState({})
  const [moduleForm, setModuleForm] = useState({ name: '', description: '' })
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
      try {
        await anamnesisService.removeQuestionFromTemplate(id, questionId)
        toast.success('Pregunta removida de la plantilla.')
        loadTemplate()
      } catch {
        toast.error('No se pudo remover la pregunta.')
      }
    }
  }

  const handleMoveQuestion = async (questionId, fromModuleId, toModuleId) => {
    if (fromModuleId === toModuleId) return
    try {
      if (toModuleId === '') {
        if (!fromModuleId) return
        await anamnesisService.removeQuestionFromModule(fromModuleId, questionId)
        toast.success('Pregunta movida sin módulo.')
      } else {
        await anamnesisService.assignQuestionsToModule(toModuleId, [questionId])
        toast.success('Pregunta asignada al módulo.')
      }
      loadTemplate()
    } catch {
      toast.error('No se pudo mover la pregunta.')
    }
  }

  const openAddModal = async (moduleId = '') => {
    const all = await anamnesisService.getAllQuestions()
    const assigned = allocatedIds()
    const available = all.filter(q => !assigned.has(q.id))
    setBankQuestions(available)
    setBankSearch('')
    setSelectedBankIds({})
    setBatchOrder(assigned.size + 1)
    setTargetModule(moduleId)
    setNewQuestionForm({ label: '', description: '', type: 'text', options: [{ value: '', label: '' }] })
    setTab('bank')
    setAddModalOpen(true)
  }

  const allocatedIds = () => {
    const ids = template.questions.map(q => q.questionId)
    template.modules.forEach(m => m.questions.forEach(q => ids.push(q.questionId)))
    return new Set(ids)
  }

  const allocatedCount = () => allocatedIds().size

  const toggleBankSelect = (qId) => {
    setSelectedBankIds(prev => ({ ...prev, [qId]: !prev[qId] }))
  }

  const handleAssignFromBank = async () => {
    const selected = Object.entries(selectedBankIds).filter(([, v]) => v).map(([qId]) => qId)
    if (selected.length === 0) return
    try {
      const items = selected.map((qId, i) => ({
        questionId: qId,
        order: batchOrder + i
      }))
      await anamnesisService.assignQuestionsToTemplate(id, { questions: items })
      if (targetModule) {
        await anamnesisService.assignQuestionsToModule(targetModule, selected)
      }
      toast.success('Preguntas asignadas correctamente.')
      setAddModalOpen(false)
      loadTemplate()
    } catch {
      toast.error('No se pudieron asignar las preguntas.')
    }
  }

  const handleCreateAndAssign = async (e) => {
    e.preventDefault()
    if (!newQuestionForm.label.trim()) return
    try {
      const created = await anamnesisService.createQuestion({
        ...newQuestionForm,
        options: newQuestionForm.type === 'select' ? newQuestionForm.options : []
      })
      await anamnesisService.assignQuestionsToTemplate(id, {
        questions: [{
          questionId: created.id,
          order: allocatedCount() + 1
        }]
      })
      if (targetModule) {
        await anamnesisService.assignQuestionsToModule(targetModule, [created.id])
      }
      toast.success('Pregunta creada y asignada correctamente.')
      setAddModalOpen(false)
      loadTemplate()
    } catch {
      toast.error('No se pudo crear la pregunta.')
    }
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

  const toggleModule = (moduleId) => {
    setCollapsedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }))
  }

  const openModuleModal = (module = null) => {
    setEditingModule(module)
    setModuleForm(module ? { name: module.name, description: module.description || '' } : { name: '', description: '' })
    setModuleModalOpen(true)
  }

  const handleSaveModule = async (e) => {
    e.preventDefault()
    if (!moduleForm.name.trim()) return
    try {
      if (editingModule) {
        await anamnesisService.updateModule(editingModule.id, moduleForm)
        toast.success('Módulo actualizado correctamente.')
      } else {
        await anamnesisService.createModule(id, moduleForm)
        toast.success('Módulo creado correctamente.')
      }
      setModuleModalOpen(false)
      loadTemplate()
    } catch {
      toast.error('No se pudo guardar el módulo.')
    }
  }

  const handleDeleteModule = async (module) => {
    if (window.confirm(`¿Eliminar el módulo "${module.name}"? Las preguntas pasarán a quedar sin agrupar.`)) {
      try {
        await anamnesisService.deleteModule(module.id)
        toast.success('Módulo eliminado correctamente.')
        loadTemplate()
      } catch {
        toast.error('No se pudo eliminar el módulo.')
      }
    }
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  const renderQuestion = (q, idx, fromModuleId) => {
    const typeLabel = questionTypes.find(t => t.value === q.type)?.label || q.type
    return (
      <div key={q.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start justify-between hover:shadow-sm transition-shadow">
        <div className="flex items-start gap-3 flex-1">
          <span className="text-sm text-gray-400 font-mono mt-1">{idx + 1}.</span>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 mb-1">{q.label}</p>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-600">{typeLabel}</span>
              {q.description && <span className="truncate max-w-xs">{q.description}</span>}
              {q.options.length > 0 && <span>{q.options.length} opciones</span>}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-1 shrink-0 ml-2">
          <div className="flex items-center gap-1">
            <select
              value={fromModuleId || ''}
              onChange={e => handleMoveQuestion(q.questionId, fromModuleId, e.target.value)}
              onClick={e => e.stopPropagation()}
              className="text-xs border border-gray-300 rounded-md px-1 py-1 bg-white outline-none"
              title="Mover a módulo"
            >
              <option value="">Sin módulo</option>
              {template.modules.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            <button onClick={() => handleRemoveQuestion(q.questionId)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
              <X size={15} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  const modules = template.modules || []
  const ungrouped = template.questions || []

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
            <p className="text-xs text-gray-400 mt-1">{allocatedCount()} preguntas</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => openModuleModal(null)}
              className="flex items-center gap-2 px-4 py-2 border border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50 text-sm font-medium"
            >
              <Layers size={18} />
              Nuevo Módulo
            </button>
            <button
              onClick={() => openAddModal()}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
            >
              <Plus size={18} />
              Agregar Pregunta
            </button>
          </div>
        </div>
      </div>

      {allocatedCount() === 0 && modules.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <p>No hay preguntas asignadas. Agrega preguntas desde el banco o crea nuevas.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {modules.sort((a, b) => a.order - b.order).map(module => (
            <section key={module.id} className="bg-gray-50 rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                <button
                  onClick={() => toggleModule(module.id)}
                  title={collapsedModules[module.id] ? 'Expandir' : 'Contraer'}
                  className="flex items-center gap-2 flex-1 min-w-0 text-left"
                >
                  <ChevronDown size={16} className={`text-gray-400 transition-transform ${collapsedModules[module.id] ? '-rotate-90' : ''}`} />
                  <Layers size={16} className="text-emerald-600 shrink-0" />
                  <h3 className="text-sm font-semibold text-gray-900 truncate">{module.name}</h3>
                  {module.description && <span className="text-xs text-gray-400 truncate">{module.description}</span>}
                  <span className="text-xs text-gray-400">({module.questions.length})</span>
                </button>
              </div>
                <div className="flex gap-1">
                  <button onClick={() => openAddModal(module.id)} title="Agregar pregunta a este módulo" className="p-1.5 rounded-md text-gray-400 hover:text-emerald-600 hover:bg-emerald-50">
                    <Plus size={15} />
                  </button>
                  <button onClick={() => openModuleModal(module)} className="p-1.5 rounded-md text-gray-400 hover:text-emerald-600 hover:bg-emerald-50">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDeleteModule(module)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {collapsedModules[module.id] ? null : (
                module.questions.length === 0 ? (
                  <p className="text-sm text-gray-400 py-3 text-center">Sin preguntas en este módulo.</p>
                ) : (
                  <div className="space-y-2">
                    {module.questions
                      .slice()
                      .sort((a, b) => a.order - b.order)
                      .map((q, idx) => renderQuestion(q, idx, module.id))}
                  </div>
                )
              )}
            </section>
          ))}

          {ungrouped.length > 0 && (
            <section className="bg-white rounded-xl border border-dashed border-gray-300 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-500">Sin módulo</h3>
                  <span className="text-xs text-gray-400">({ungrouped.length})</span>
                </div>
              </div>
              <div className="space-y-2">
                {ungrouped
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((q, idx) => renderQuestion(q, idx, null))}
              </div>
            </section>
          )}
        </div>
      )}

      <Modal open={moduleModalOpen} onClose={() => setModuleModalOpen(false)} title={editingModule ? 'Editar módulo' : 'Nuevo módulo'}>
        <form onSubmit={handleSaveModule} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input type="text" value={moduleForm.name} onChange={e => setModuleForm(f => ({ ...f, name: e.target.value }))} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea rows={2} value={moduleForm.description} onChange={e => setModuleForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <button type="submit" className="w-full px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
            {editingModule ? 'Guardar cambios' : 'Crear módulo'}
          </button>
        </form>
      </Modal>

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
                <input
                  type="text"
                  value={bankSearch}
                  onChange={e => setBankSearch(e.target.value)}
                  placeholder="Buscar pregunta..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 mb-3"
                />
                <div className="max-h-64 overflow-y-auto space-y-2 mb-4">
                  {bankQuestions.filter(q => normalize(q.label).includes(normalize(bankSearch))).map(q => {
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
                  {bankQuestions.filter(q => normalize(q.label).includes(normalize(bankSearch))).length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">Sin resultados para "{bankSearch}".</p>
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Orden inicial</label>
                  <input type="number" value={batchOrder} onChange={e => setBatchOrder(+e.target.value)} min={1}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div className="mb-4">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Agrupar en módulo (opcional)</label>
                  <select value={targetModule} onChange={e => setTargetModule(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                    <option value="">Sin módulo</option>
                    {template.modules.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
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
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Agrupar en módulo (opcional)</label>
              <select value={targetModule} onChange={e => setTargetModule(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="">Sin módulo</option>
                {template.modules.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="w-full px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
              Crear y asignar a plantilla
            </button>
          </form>
        )}
      </Modal>
    </div>
  )
}