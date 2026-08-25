import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Loader2, ClipboardList, Layers } from 'lucide-react'
import patientService from '../services/patientService'
import anamnesisService from '../services/anamnesisService'
import { useToast } from '../components/ui/Toast'

export default function AnamnesisDetailPage() {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [patient, setPatient] = useState(null)
  const [template, setTemplate] = useState(null)
  const [templates, setTemplates] = useState([])
  const [record, setRecord] = useState(null)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [step, setStep] = useState(null)

  useEffect(() => {
    (async () => {
      const p = await patientService.getById(patientId)
      if (!p) { navigate('/anamnesis'); return }
      setPatient(p)

      const existingRecord = await anamnesisService.getByPatient(patientId)
      if (existingRecord) {
        setRecord(existingRecord)
        const t = await anamnesisService.getTemplateById(existingRecord.templateId)
        setTemplate(t)
        const map = {}
        existingRecord.answers.forEach(a => { map[a.questionId] = a.value })
        setAnswers(map)
        setStep('fill')
      } else {
        const allTemplates = await anamnesisService.getAllTemplates()
        if (allTemplates.length === 0) { navigate('/anamnesis/templates'); return }
        setTemplates(allTemplates)
        setStep('select')
      }
      setLoading(false)
    })()
  }, [patientId])

  const handleSelectTemplate = async (templateId) => {
    setLoading(true)
    const t = await anamnesisService.getTemplateById(templateId)
    setTemplate(t)
    const map = {}
    t.questions.forEach(q => { map[q.questionId] = '' })
    setAnswers(map)
    setStep('fill')
    setLoading(false)
  }

  const setAnswer = (questionId, value) => {
    setAnswers(a => ({ ...a, [questionId]: value }))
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
          patientId,
          templateId: template.id,
          answers: answerList
        })
        setRecord(created)
        toast.success('Anamnesis guardada correctamente.')
      }
    } catch {
      toast.error('No se pudo guardar la anamnesis.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  return (
    <div>
      <button onClick={() => navigate('/anamnesis')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={16} /> Volver a pacientes
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900">{patient?.name}</h2>
        {template && <p className="text-sm text-gray-500 mt-1">Plantilla: {template.name}</p>}
      </div>

      {step === 'select' && (
        <div>
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">Selecciona una plantilla</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {templates.map(t => (
              <button
                key={t.id}
                onClick={() => handleSelectTemplate(t.id)}
                className="text-left bg-white rounded-xl border border-gray-200 p-5 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 mb-2">
                  <ClipboardList size={20} className="text-emerald-600 shrink-0" />
                  <h4 className="font-semibold text-gray-900">{t.name}</h4>
                </div>
                {t.description && <p className="text-sm text-gray-500 mb-2">{t.description}</p>}
                <span className="text-xs text-gray-400">{t.questionCount ?? '?'} preguntas</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'fill' && template && (
        <>
          <div className="space-y-6 mb-6">
            {modules.length > 0 && modules.sort((a, b) => a.order - b.order).map(module => (
              <section key={module.id}>
                <div className="flex items-center gap-2 mb-2">
                  <Layers size={16} className="text-emerald-600" />
                  <h3 className="text-sm font-semibold text-gray-800">{module.name}</h3>
                </div>
                <div className="space-y-4">
                  {module.questions
                    .slice().sort((a, b) => a.order - b.order)
                    .map(q => renderQuestion(q))}
                </div>
              </section>
            ))}

            {ungrouped.length > 0 && (
              <section>
                <div className="space-y-4">
                  {ungrouped
                    .slice().sort((a, b) => a.order - b.order)
                    .map(q => renderQuestion(q))}
                </div>
              </section>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => navigate('/anamnesis')}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {record ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
