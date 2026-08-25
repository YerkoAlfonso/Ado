import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, ArrowLeft, X, ChevronDown, ChevronUp } from 'lucide-react'
import Modal from '../components/layout/Modal'
import ModuleForm from '../components/tests/ModuleForm'
import TestForm from '../components/tests/TestForm'
import testService from '../services/testService'
import classificationTableService from '../services/classificationTableService'
import { useToast } from '../components/ui/Toast'

const normalize = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export default function TestBuilderPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [test, setTest] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [tables, setTables] = useState([])
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    testService.getTestById(id).then(t => {
      if (!t) { navigate('/tests'); return }
      setTest(t)
      setLoaded(true)
    })
    classificationTableService.getAll().then(setTables)
  }, [id])

  const handleSubmitTest = async (data) => {
    try {
      await testService.updateTest(id, data)
      const updated = await testService.getTestById(id)
      setTest(updated)
      setEditOpen(false)
      toast.success('Prueba actualizada correctamente.')
    } catch {
      toast.error('No se pudo guardar la prueba.')
    }
  }

  if (!loaded) return null

  return (
    <>
      <TestBuilderInner test={test} onEditTest={() => setEditOpen(true)} />
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Editar Prueba">
        <TestForm test={test} tables={tables} onSubmit={handleSubmitTest} onCancel={() => setEditOpen(false)} />
      </Modal>
    </>
  )
}

function TestBuilderInner({ test, onEditTest }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [modules, setModules] = useState(() => [...(test.modules || [])].sort((a, b) => a.order - b.order))
  const [expandedModules, setExpandedModules] = useState({})
  const [modalType, setModalType] = useState(null)
  const [editingItem, setEditingItem] = useState(null)
  const [targetModuleId, setTargetModuleId] = useState(null)
  const [targetQuestionCount, setTargetQuestionCount] = useState(0)

  const refresh = async () => {
    const t = await testService.getTestById(test.id)
    setModules([...(t.modules || [])].sort((a, b) => a.order - b.order))
  }

  const toggleModule = (modId) => {
    setExpandedModules(prev => ({ ...prev, [modId]: !prev[modId] }))
  }

  const handleNewModule = () => {
    setEditingItem(null)
    setModalType('module')
  }

  const handleEditModule = (mod) => {
    setEditingItem(mod)
    setModalType('module')
  }

  const handleSubmitModule = async (data) => {
    try {
      if (editingItem) {
        await testService.updateModule(editingItem.id, data)
        toast.success('Módulo actualizado correctamente.')
      } else {
        await testService.createModule({ ...data, testId: test.id })
        toast.success('Módulo creado correctamente.')
      }
      setModalType(null)
      setEditingItem(null)
      refresh()
    } catch {
      toast.error('No se pudo guardar el módulo.')
    }
  }

  const handleDeleteModule = async (mod) => {
    if (window.confirm(`¿Eliminar el módulo "${mod.name}"?`)) {
      try {
        await testService.deleteModule(mod.id)
        toast.success('Módulo eliminado correctamente.')
        refresh()
      } catch {
        toast.error('No se pudo eliminar el módulo.')
      }
    }
  }

  const handleOpenAddQuestion = (moduleId) => {
    const mod = modules.find(m => m.id === moduleId)
    setTargetModuleId(moduleId)
    setTargetQuestionCount(mod?.questions?.length || 0)
    setModalType('add-question')
  }

  const handleRemoveQuestion = async (moduleId, questionId) => {
    if (window.confirm('¿Quitar esta pregunta del módulo?')) {
      try {
        await testService.removeQuestionFromModule(moduleId, questionId)
        toast.success('Pregunta removida del módulo.')
        refresh()
      } catch {
        toast.error('No se pudo remover la pregunta.')
      }
    }
  }

  return (
    <div>
      <button onClick={() => navigate('/tests')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={16} /> Volver a pruebas
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{test.name}</h2>
            <p className="text-sm text-gray-500 mt-1">{test.description}</p>
            {test.classificationTableName && (
              <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
                {test.classificationTableName}
              </span>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={onEditTest}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
            >
              <Pencil size={18} />
              Editar Prueba
            </button>
            <button
              onClick={handleNewModule}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
            >
              <Plus size={18} />
              Agregar Módulo
            </button>
          </div>
        </div>
      </div>

      {modules.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <p>No hay módulos. Crea el primer módulo para comenzar.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {modules.map(mod => {
            const isOpen = expandedModules[mod.id] !== false
            const modQuestions = mod.questions || []
            return (
              <div key={mod.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 flex items-center justify-between">
                  <button onClick={() => toggleModule(mod.id)} className="flex items-center gap-2 text-left flex-1">
                    {isOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                    <div>
                      <h3 className="font-semibold text-gray-900">{mod.name}</h3>
                      <p className="text-xs text-gray-500">{modQuestions.length} preguntas</p>
                    </div>
                  </button>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleOpenAddQuestion(mod.id)} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50">
                      <Plus size={16} />
                    </button>
                    <button onClick={() => handleEditModule(mod)} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => handleDeleteModule(mod)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="divide-y divide-gray-100">
                    {modQuestions.length === 0 ? (
                      <p className="px-6 py-4 text-sm text-gray-400 italic">Sin preguntas asignadas.</p>
                    ) : (
                      modQuestions.map(q => (
                        <div key={q.id} className="px-6 py-3 flex items-start justify-between hover:bg-gray-50">
                          <div className="flex items-start gap-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700 shrink-0 mt-0.5">
                              {q.code}
                            </span>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{q.title}</p>
                              <p className="text-xs text-gray-400">{q.options.length} opciones</p>
                            </div>
                          </div>
                          <button onClick={() => handleRemoveQuestion(mod.id, q.questionId)} className="p-1 rounded-md text-gray-400 hover:text-red-600">
                            <X size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalType === 'module'} onClose={() => { setModalType(null); setEditingItem(null) }} title={editingItem ? 'Editar Módulo' : 'Nuevo Módulo'}>
        <ModuleForm module={editingItem} onSubmit={handleSubmitModule} onCancel={() => { setModalType(null); setEditingItem(null) }} />
      </Modal>

      <AddQuestionModal
        open={modalType === 'add-question'}
        moduleId={targetModuleId}
        initialOrder={targetQuestionCount + 1}
        onClose={() => { setModalType(null); setTargetModuleId(null) }}
        onAssigned={refresh}
      />
    </div>
  )
}

function AddQuestionModal({ open, moduleId, onClose, onAssigned, initialOrder = 1 }) {
  const toast = useToast()
  const [tab, setTab] = useState('bank')
  const [bankQuestions, setBankQuestions] = useState([])
  const [bankSearch, setBankSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState({})
  const [batchOrder, setBatchOrder] = useState(1)
  const [newForm, setNewForm] = useState({ code: '', title: '', description: '', options: [{ value: 0, label: '' }] })

  useEffect(() => {
    if (!open) return
    ;(async () => {
      const all = await testService.getAllQuestions()
      setBankQuestions(all)
      setBankSearch('')
      setSelectedIds({})
      setBatchOrder(initialOrder)
      setNewForm({ code: '', title: '', description: '', options: [{ value: 0, label: '' }] })
      setTab('bank')
    })()
  }, [open, moduleId, initialOrder])

  const toggleSelect = (qId) => {
    setSelectedIds(prev => ({ ...prev, [qId]: !prev[qId] }))
  }

  const handleAssignFromBank = async () => {
    const selected = Object.entries(selectedIds).filter(([, v]) => v).map(([qId]) => qId)
    if (selected.length === 0) return
    try {
      const items = selected.map((qId, i) => ({
        questionId: qId,
        order: batchOrder + i
      }))
      await testService.assignQuestionsToModule(moduleId, { questions: items })
      toast.success('Preguntas asignadas correctamente.')
      onAssigned()
      onClose()
    } catch {
      toast.error('No se pudieron asignar las preguntas.')
    }
  }

  const handleCreateAndAssign = async (e) => {
    e.preventDefault()
    if (!newForm.code.trim() || !newForm.title.trim()) return
    try {
      const created = await testService.createQuestion(newForm)
      await testService.assignQuestionsToModule(moduleId, {
        questions: [{ questionId: created.id, order: batchOrder }]
      })
      toast.success('Pregunta creada y asignada correctamente.')
      onAssigned()
      onClose()
    } catch {
      toast.error('No se pudo crear la pregunta.')
    }
  }

  const setNf = field => e => setNewForm(f => ({ ...f, [field]: e.target.value }))
  const setOpt = (idx, field) => e => {
    const opts = [...newForm.options]
    opts[idx] = { ...opts[idx], [field]: field === 'value' ? +e.target.value : e.target.value }
    setNewForm(f => ({ ...f, options: opts }))
  }
  const addOpt = () => setNewForm(f => ({ ...f, options: [...f.options, { value: 0, label: '' }] }))
  const remOpt = (idx) => {
    if (newForm.options.length <= 1) return
    setNewForm(f => ({ ...f, options: f.options.filter((_, i) => i !== idx) }))
  }

  return (
    <Modal open={open} onClose={onClose} title="Agregar Pregunta">
      <div className="flex gap-1 mb-4 border-b border-gray-200">
        <button
          onClick={() => setTab('bank')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'bank' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Desde banco
        </button>
        <button
          onClick={() => setTab('new')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'new' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 mb-3"
              />
              <div className="max-h-64 overflow-y-auto space-y-2 mb-4">
                {bankQuestions.filter(q => normalize(`${q.code} ${q.title}`).includes(normalize(bankSearch))).map(q => {
                  const isSelected = selectedIds[q.id]
                  return (
                    <label
                      key={q.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${isSelected ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}
                    >
                      <input type="checkbox" checked={!!isSelected} onChange={() => toggleSelect(q.id)} className="mt-1 rounded text-indigo-600" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700">{q.code}</span>
                          <p className="text-sm font-medium text-gray-900">{q.title}</p>
                        </div>
                        <span className="text-xs text-gray-400">{q.options.length} opciones</span>
                      </div>
                    </label>
                  )
                })}
                {bankQuestions.filter(q => normalize(`${q.code} ${q.title}`).includes(normalize(bankSearch))).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">Sin resultados para "{bankSearch}".</p>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-700 mb-1">Orden inicial</label>
                <input type="number" value={batchOrder} onChange={e => setBatchOrder(+e.target.value)} min={1}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <button
                onClick={handleAssignFromBank}
                disabled={!Object.values(selectedIds).some(v => v)}
                className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                Asignar seleccionadas
              </button>
            </>
          )}
        </div>
      ) : (
        <form onSubmit={handleCreateAndAssign} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Código *</label>
              <input type="text" value={newForm.code} onChange={setNf('code')} required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
            <input type="text" value={newForm.title} onChange={setNf('title')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea rows={2} value={newForm.description} onChange={setNf('description')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Opciones</label>
            {newForm.options.map((opt, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input type="number" placeholder="Valor" value={opt.value} onChange={setOpt(idx, 'value')}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input type="text" placeholder="Etiqueta" value={opt.label} onChange={setOpt(idx, 'label')}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <button type="button" onClick={() => remOpt(idx)} className="p-2 text-red-400 hover:text-red-600">✕</button>
              </div>
            ))}
            <button type="button" onClick={addOpt} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">+ Agregar opción</button>
          </div>
          <button type="submit" className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            Crear y asignar a módulo
          </button>
        </form>
      )}
    </Modal>
  )
}
