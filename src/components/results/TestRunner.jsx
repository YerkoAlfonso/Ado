import { useState } from 'react'
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react'
import QuestionCard from './QuestionCard'

export default function TestRunner({ test, modules, resultId, resultMeta, onSaveAnswer, onComplete, onBack, diagnostico, onDiagnosticoChange, onSaveDiagnostico, initialAnswers }) {
  const [currentModuleIdx, setCurrentModuleIdx] = useState(0)
  const [answers, setAnswers] = useState(initialAnswers || {})
  const [saving, setSaving] = useState(false)

  const currentModule = modules[currentModuleIdx]
  const currentQuestions = currentModule?.questions || []
  const totalModules = modules.length
  const isLast = currentModuleIdx === totalModules - 1

  const answered = Object.keys(answers).length
  const total = modules.reduce((sum, m) => sum + (m.questions?.length || 0), 0)
  const progress = total > 0 ? Math.round((answered / total) * 100) : 0

  const handleSelect = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }))
    onSaveAnswer({ testResultId: resultId, questionId, value })
  }

  const handleNext = () => {
    if (currentModuleIdx < totalModules - 1) {
      setCurrentModuleIdx(i => i + 1)
    }
  }

  const handlePrev = () => {
    if (currentModuleIdx > 0) {
      setCurrentModuleIdx(i => i - 1)
    }
  }

  const handleFinish = async () => {
    setSaving(true)
    if (diagnostico) {
      await onSaveDiagnostico()
    }
    onComplete()
  }

  const moduleProgress = currentQuestions.filter(q => answers[q.questionId] !== undefined).length

  return (
    <div>
      <button onClick={onBack} className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1">
        <ChevronLeft size={16} /> Volver
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-gray-900">{test.name}</h2>
          <span className="text-sm text-gray-500">{progress}% completado</span>
        </div>
        {resultMeta && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 mb-3 pt-3 border-t border-gray-100 text-xs text-gray-600">
            <div>
              <span className="text-gray-400">Paciente:</span>
              <p className="font-medium text-gray-900 truncate">{resultMeta.patientName || '—'}</p>
            </div>
            <div>
              <span className="text-gray-400">Evaluador:</span>
              <p className="font-medium text-gray-900 truncate">{resultMeta.evaluatorName || '—'}</p>
            </div>
            <div>
              <span className="text-gray-400">Fecha:</span>
              <p className="font-medium text-gray-900">{resultMeta.date ? new Date(resultMeta.date).toLocaleDateString('es-CL') : '—'}</p>
            </div>
            <div>
              <span className="text-gray-400">Colegio:</span>
              <p className="font-medium text-gray-900 truncate">{resultMeta.colegio || '—'}</p>
            </div>
          </div>
        )}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className="bg-indigo-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {modules.map((m, idx) => {
          const qs = m.questions || []
          const answeredCount = qs.filter(q => answers[q.questionId] !== undefined).length
          const isActive = idx === currentModuleIdx
          const isComplete = qs.length > 0 && answeredCount === qs.length
          return (
            <button
              key={m.id}
              onClick={() => setCurrentModuleIdx(idx)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : isComplete
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {isComplete && <CheckCircle size={12} />}
              {m.name}
            </button>
          )
        })}
      </div>

      {currentModule && (
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">{currentModule.name}</h3>
            <span className="text-xs text-gray-500">{moduleProgress}/{currentQuestions.length} respondidas</span>
          </div>
          {currentModule.description && (
            <p className="text-sm text-gray-500 mt-1">{currentModule.description}</p>
          )}
        </div>
      )}

      <div className="space-y-4 mb-8">
        {currentQuestions.map(q => (
          <QuestionCard
            key={q.id}
            question={q}
            selectedValue={answers[q.questionId]}
            onSelect={handleSelect}
          />
        ))}
      </div>

      {isLast && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones al Diagnóstico</label>
            <textarea
              value={diagnostico}
              onChange={e => onDiagnosticoChange(e.target.value)}
              placeholder="Escribe las observaciones del diagnóstico..."
              rows={4}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-y"
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          onClick={handlePrev}
          disabled={currentModuleIdx === 0}
          className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} /> Módulo anterior
        </button>

        {isLast ? (
          <button
            onClick={handleFinish}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            <CheckCircle size={18} />
            {saving ? 'Guardando...' : 'Finalizar prueba'}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
          >
            Siguiente módulo <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
