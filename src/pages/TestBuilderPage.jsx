import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react'
import Modal from '../components/layout/Modal'
import ModuleForm from '../components/tests/ModuleForm'
import QuestionForm from '../components/tests/QuestionForm'
import testService from '../services/testService'

export default function TestBuilderPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [test, setTest] = useState(null)
  const [modules, setModules] = useState([])
  const [questions, setQuestions] = useState([])
  const [expandedModules, setExpandedModules] = useState({})
  const [modalType, setModalType] = useState(null)
  const [editingItem, setEditingItem] = useState(null)
  const [targetModuleId, setTargetModuleId] = useState(null)

  useEffect(() => {
    const t = testService.getTestById(id)
    if (!t) { navigate('/tests'); return }
    setTest(t)
    loadData()
  }, [id])

  const loadData = () => {
    setModules(testService.getModulesByTest(id))
    const allQ = testService.getAllQuestions()
    setQuestions(allQ)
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

  const handleSubmitModule = (data) => {
    if (editingItem) {
      testService.updateModule(editingItem.id, { ...data, testId: id })
    } else {
      testService.createModule({ ...data, testId: id })
    }
    setModalType(null)
    setEditingItem(null)
    loadData()
  }

  const handleDeleteModule = (mod) => {
    if (window.confirm(`¿Eliminar el módulo "${mod.name}" y todas sus preguntas?`)) {
      testService.deleteModule(mod.id)
      loadData()
    }
  }

  const handleNewQuestion = (moduleId) => {
    setEditingItem(null)
    setTargetModuleId(moduleId)
    setModalType('question')
  }

  const handleEditQuestion = (q) => {
    setEditingItem(q)
    setTargetModuleId(q.moduleId)
    setModalType('question')
  }

  const handleSubmitQuestion = (data) => {
    if (editingItem) {
      testService.updateQuestion(editingItem.id, { ...data, moduleId: editingItem.moduleId })
    } else {
      testService.createQuestion({ ...data, moduleId: targetModuleId })
    }
    setModalType(null)
    setEditingItem(null)
    setTargetModuleId(null)
    loadData()
  }

  const handleDeleteQuestion = (q) => {
    if (window.confirm(`¿Eliminar la pregunta ${q.code}?`)) {
      testService.deleteQuestion(q.id)
      loadData()
    }
  }

  const getModuleQuestions = (moduleId) =>
    questions.filter(q => q.moduleId === moduleId).sort((a, b) => a.order - b.order)

  if (!test) return null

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
          </div>
          <button
            onClick={handleNewModule}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors shrink-0"
          >
            <Plus size={18} />
            Agregar Módulo
          </button>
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
            const modQuestions = getModuleQuestions(mod.id)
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
                    <button onClick={() => handleNewQuestion(mod.id)} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50">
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
                      <p className="px-6 py-4 text-sm text-gray-400 italic">Sin preguntas. Agrega la primera pregunta.</p>
                    ) : (
                      modQuestions.map(q => (
                        <div key={q.id} className="px-6 py-3 flex items-start justify-between hover:bg-gray-50">
                          <div className="flex items-start gap-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700 shrink-0 mt-0.5">
                              {q.code}
                            </span>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{q.title}</p>
                              <p className="text-xs text-gray-400">{q.options.length} opciones · Orden {q.order}</p>
                            </div>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button onClick={() => handleEditQuestion(q)} className="p-1 rounded-md text-gray-400 hover:text-indigo-600">
                              <Pencil size={14} />
                            </button>
                            <button onClick={() => handleDeleteQuestion(q)} className="p-1 rounded-md text-gray-400 hover:text-red-600">
                              <Trash2 size={14} />
                            </button>
                          </div>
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

      <Modal open={modalType === 'question'} onClose={() => { setModalType(null); setEditingItem(null); setTargetModuleId(null) }} title={editingItem ? 'Editar Pregunta' : 'Nueva Pregunta'}>
        <QuestionForm question={editingItem} onSubmit={handleSubmitQuestion} onCancel={() => { setModalType(null); setEditingItem(null); setTargetModuleId(null) }} />
      </Modal>
    </div>
  )
}
