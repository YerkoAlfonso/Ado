import { Download, ArrowLeft } from 'lucide-react'
import { formatDate } from '../../utils/helpers'

export default function ResultView({ result, modules, answers, onDownloadPdf, onBack }) {
  return (
    <div id="result-content">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft size={16} /> Volver
        </button>
        <button
          onClick={onDownloadPdf}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
        >
          <Download size={18} />
          Descargar PDF
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Resultado de la Evaluación</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Paciente</p>
            <p className="font-medium text-gray-900">{result?.patientName || '—'}</p>
          </div>
          <div>
            <p className="text-gray-500">RUT</p>
            <p className="font-medium text-gray-900">{result?.patientRut || '—'}</p>
          </div>
          <div>
            <p className="text-gray-500">Prueba</p>
            <p className="font-medium text-gray-900">{result?.testName || '—'}</p>
          </div>
          <div>
            <p className="text-gray-500">Fecha de evaluación</p>
            <p className="font-medium text-gray-900">{result?.date ? formatDate(result.date) : '—'}</p>
          </div>
          <div>
            <p className="text-gray-500">Evaluador</p>
            <p className="font-medium text-gray-900">{result?.evaluatorName || '—'}</p>
          </div>
          <div>
            <p className="text-gray-500">Colegio</p>
            <p className="font-medium text-gray-900">{result?.colegio || '—'}</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {modules.map(mod => {
          const modAnswers = answers.filter(a => a.moduleId === mod.moduleId)
          return (
            <div key={mod.moduleId} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{mod.moduleName}</h3>
                  {mod.count > 0 && (
                    <p className="text-xs text-gray-500">
                      Puntaje total: <span className="font-medium">{mod.total}</span> / Promedio: <span className="font-medium">{mod.average}</span>
                    </p>
                  )}
                </div>
                <span className="text-sm font-semibold text-indigo-600">{mod.total}</span>
              </div>

              <div className="divide-y divide-gray-100">
                {modAnswers.length === 0 ? (
                  <p className="px-6 py-4 text-sm text-gray-400 italic">Sin respuestas en este módulo</p>
                ) : (
                  modAnswers.map(a => (
                    <div key={a.id} className="px-6 py-3">
                      <div className="flex items-start gap-2 mb-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700 shrink-0">
                          {a.questionCode}
                        </span>
                        <p className="text-sm text-gray-900">{a.questionTitle}</p>
                      </div>
                      <div className="ml-8 flex items-center gap-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">
                          {a.value}
                        </span>
                        <span className="text-sm text-gray-600">{a.valueLabel}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
