import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardPenLine, Save, Loader2, ArrowLeft, CheckCircle2, Layers } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import SearchableSelect from '../components/ui/SearchableSelect'
import patientService from '../services/patientService'
import userService from '../services/userService'
import anamnesisService from '../services/anamnesisService'
import { useToast } from '../components/ui/Toast'

const normalize = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const calcAge = birthDate => {
  if (!birthDate) return ''
  const birth = new Date(birthDate)
  if (isNaN(birth)) return ''
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const m = now.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
  return String(age)
}

const formatDate = birthDate => {
  if (!birthDate) return ''
  const d = new Date(birthDate)
  if (isNaN(d)) return ''
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

const buildPatientAutofill = (template, patient) => {
  const autofill = {}
  if (!template || !patient) return autofill

  const questions = []
  ;(template.modules || []).forEach(m => (m.questions || []).forEach(q => questions.push(q)))
  ;(template.questions || []).forEach(q => questions.push(q))

  const apoderadoNombre = patient.requiereApoderado ? (patient.apoderadoNombre || '') : ''

  questions.forEach(q => {
    const label = normalize(q.label)
    let value = ''
    if (label.includes('nombre completo del paciente')) {
      value = patient.name || ''
    } else if (label.includes('rut')) {
      value = patient.rut || ''
    } else if (label.includes('fecha de nacimiento')) {
      value = formatDate(patient.birthDate)
    } else if (label.includes('edad')) {
      value = calcAge(patient.birthDate)
    } else if (label.includes('sexo')) {
      value = patient.sexo || ''
    } else if (label.includes('nombre') && label.includes('madre')) {
      value = apoderadoNombre || ''
    } else if (label.includes('nombre') && label.includes('padre')) {
      value = apoderadoNombre || ''
    }
    if (value) autofill[q.questionId] = value
  })

  return autofill
}

export default function TakeAnamnesisPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { user: currentUser } = useAuth()
  const [patients, setPatients] = useState([])
  const [users, setUsers] = useState([])
  const [templates, setTemplates] = useState([])
  const [selectedPatient, setSelectedPatient] = useState('')
  const [selectedEvaluator, setSelectedEvaluator] = useState(currentUser?.id || '')
  const [applicationDate, setApplicationDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedTemplate, setSelectedTemplate] = useState('')
  const [template, setTemplate] = useState(null)
  const [answers, setAnswers] = useState({})
  const [record, setRecord] = useState(null)
  const [step, setStep] = useState('config')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    Promise.all([
      patientService.getAll(),
      userService.getAll(),
      anamnesisService.getAllTemplates()
    ]).then(([p, u, t]) => {
      setPatients(p)
      setUsers(u)
      setTemplates(t)
    })
  }, [])

  const handleStart = async () => {
    if (!selectedPatient || !selectedTemplate) return
    setLoading(true)
    const t = await anamnesisService.getTemplateById(selectedTemplate)
    const allQuestions = []
    ;(t.modules || []).forEach(m => (m.questions || []).forEach(q => allQuestions.push(q)))
    ;(t.questions || []).forEach(q => allQuestions.push(q))
    const map = {}
    allQuestions.forEach(q => { map[q.questionId] = '' })

    const p = patients.find(p => p.id === selectedPatient)
    const autofill = buildPatientAutofill(t, p)
    Object.keys(autofill).forEach(qid => { map[qid] = autofill[qid] })

    const existing = await anamnesisService.getByPatient(selectedPatient)
    if (existing) {
      setRecord(existing)
      existing.answers.forEach(a => { map[a.questionId] = a.value })
    }

    setTemplate(t)
    setAnswers(map)
    setStep('fill')
    setLoading(false)
  }

  const setAnswer = (questionId, value) => {
    setAnswers(a => ({ ...a, [questionId]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const answerList = Object.entries(answers).map(([questionId, value]) => ({
        questionId, value
      }))

      if (record) {
        await anamnesisService.updateRecordAnswers(record.id, { answers: answerList })
        toast.success('Anamnesis actualizada correctamente.')
      } else {
        const created = await anamnesisService.saveRecord({
          patientId: selectedPatient,
          templateId: template.id,
          answers: answerList
        })
        setRecord(created)
        toast.success('Anamnesis guardada correctamente.')
      }
      setStep('complete')
    } catch {
      toast.error('No se pudo guardar la anamnesis.')
    } finally {
      setSaving(false)
    }
  }

  const handleBack = () => {
    setStep('config')
    setTemplate(null)
    setAnswers({})
    setRecord(null)
  }

  const renderQuestion = (q) => (
    <div key={q.id} className="bg-white rounded-xl border border-gray-200 p-5">
      <label className="block text-sm font-medium text-gray-900 mb-2">{q.label}</label>
      {q.description && <p className="text-xs text-gray-500 mb-2">{q.description}</p>}

      {q.type === 'textarea' ? (
        <textarea
          rows={4} value={answers[q.questionId] || ''}
          onChange={e => setAnswer(q.questionId, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
      ) : q.type === 'number' ? (
        <input
          type="number" value={answers[q.questionId] || ''}
          onChange={e => setAnswer(q.questionId, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
      ) : q.type === 'date' ? (
        <input
          type="date" value={answers[q.questionId] || ''}
          onChange={e => setAnswer(q.questionId, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
      ) : q.type === 'boolean' ? (
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio" name={q.questionId} checked={answers[q.questionId] === 'true'}
              onChange={() => setAnswer(q.questionId, 'true')}
              className="text-emerald-600"
            />
            Sí
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio" name={q.questionId} checked={answers[q.questionId] === 'false'}
              onChange={() => setAnswer(q.questionId, 'false')}
              className="text-emerald-600"
            />
            No
          </label>
        </div>
      ) : q.type === 'select' ? (
        <select
          value={answers[q.questionId] || ''}
          onChange={e => setAnswer(q.questionId, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
        >
          <option value="">Seleccionar...</option>
          {[...q.options].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(o => (
            <option key={o.id} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : (
        <input
          type="text" value={answers[q.questionId] || ''}
          onChange={e => setAnswer(q.questionId, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
      )}
    </div>
  )

  const modules = template?.modules || []
  const ungrouped = template?.questions || []

  const patient = patients.find(p => p.id === selectedPatient)

  if (step === 'complete') {
    return (
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-6">
            <CheckCircle2 size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Anamnesis guardada</h2>
          <p className="text-gray-500">Las respuestas han sido guardadas exitosamente.</p>
        </div>
        <div className="flex justify-center gap-4">
          <button
            onClick={handleBack}
            className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
          >
            Nueva anamnesis
          </button>
          <button
            onClick={() => navigate('/take-anamnesis')}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
          >
            Volver
          </button>
        </div>
      </div>
    )
  }

  if (step === 'fill' && template) {
    return (
      <div className="max-w-6xl mx-auto">
        <button onClick={handleBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={16} /> Volver a configuración
        </button>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900">{patient?.name}</h2>
          <p className="text-sm text-gray-500 mt-1">Plantilla: {template.name}</p>
        </div>

        <div className="space-y-6 mb-6">
          {modules.length > 0 && modules.sort((a, b) => a.order - b.order).map(module => (
            <section key={module.id}>
              <div className="flex items-center gap-2 mb-3">
                <Layers size={16} className="text-emerald-600" />
                <h3 className="text-sm font-semibold text-gray-800">{module.name}</h3>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                {module.questions
                  .slice().sort((a, b) => a.order - b.order)
                  .map(q => renderQuestion(q))}
              </div>
            </section>
          ))}

          {ungrouped.length > 0 && (
            <section>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                {ungrouped
                  .slice().sort((a, b) => a.order - b.order)
                  .map(q => renderQuestion(q))}
              </div>
            </section>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {record ? 'Actualizar anamnesis' : 'Guardar anamnesis'}
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Tomar Anamnesis</h2>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar Paciente <span className="text-red-500">*</span></label>
            <SearchableSelect
              options={patients}
              value={selectedPatient}
              onChange={setSelectedPatient}
              placeholder="Buscar paciente por nombre o RUT..."
              searchPlaceholder="Escribe nombre o RUT..."
              displayLabel={p => `${p.name}${p.rut ? ` (${p.rut})` : ''}`}
              displaySearch={p => `${p.name} ${p.rut || ''}`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={applicationDate}
              onChange={e => setApplicationDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Evaluador</label>
            <SearchableSelect
              options={users}
              value={selectedEvaluator}
              onChange={setSelectedEvaluator}
              placeholder="Buscar evaluador..."
              searchPlaceholder="Escribe nombre o RUT..."
              displayLabel={u => `${u.nombre} ${u.apellidoPaterno || ''}${u.rut ? ` (${u.rut})` : ''}`}
              displaySearch={u => `${u.nombre} ${u.apellidoPaterno || ''} ${u.rut || ''}`}
            />
            <p className="text-xs text-gray-400 mt-1">Seleccionado por defecto el usuario actual</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Plantilla <span className="text-red-500">*</span></label>
            <select
              value={selectedTemplate}
              onChange={e => setSelectedTemplate(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
            >
              <option value="">— Seleccionar —</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedPatient && selectedTemplate && (
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600 space-y-1 mt-5 grid grid-cols-1 md:grid-cols-3 gap-2 md:space-y-0">
            <p><span className="font-medium">Paciente:</span> {patients.find(p => p.id === selectedPatient)?.name}</p>
            <p><span className="font-medium">Fecha:</span> {new Date(applicationDate).toLocaleDateString('es-CL')}</p>
            <p><span className="font-medium">Plantilla:</span> {templates.find(t => t.id === selectedTemplate)?.name}</p>
          </div>
        )}

        <button
          onClick={handleStart}
          disabled={!selectedPatient || !selectedTemplate || loading}
          className="w-full py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors flex items-center justify-center gap-2 mt-5"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <ClipboardPenLine size={16} />}
          {loading ? 'Cargando...' : (record ? 'Continuar anamnesis' : 'Comenzar anamnesis')}
        </button>
      </div>
    </div>
  )
}
