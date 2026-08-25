import { useState } from 'react'
import { Download, ArrowLeft, Edit3, X, Loader, Sparkles, Save, AlertTriangle, Eye } from 'lucide-react'
import { formatDate } from '../../utils/helpers'
import Modal from '../layout/Modal'
import anamnesisService from '../../services/anamnesisService'

function calcAge(birthDate) {
  if (!birthDate) return null
  const birth = new Date(birthDate)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

export default function ResultView({ result, modules, answers, downloading, onDownloadPdf, onBack, onEditFirmas, onGenerateResumen, onSaveResumen, onSaveObservaciones, onSaveDescripcionResultados, anamnesis }) {
  const [generatingResumen, setGeneratingResumen] = useState(false)
  const [draftResumen, setDraftResumen] = useState(null)
  const [resumenError, setResumenError] = useState('')
  const [editingObs, setEditingObs] = useState(false)
  const [draftObs, setDraftObs] = useState({ diagnostico: '' })
  const [savingObs, setSavingObs] = useState(false)
  const [editingDescripcion, setEditingDescripcion] = useState(false)
  const [draftDescripcion, setDraftDescripcion] = useState('')
  const [savingDescripcion, setSavingDescripcion] = useState(false)
  const [showAnamnesisModal, setShowAnamnesisModal] = useState(false)
  const [anamnesisTemplate, setAnamnesisTemplate] = useState(null)
  const [loadingTemplate, setLoadingTemplate] = useState(false)
  const age = calcAge(result?.patientBirthDate)

  const groupedByModule = {}
  answers.forEach(a => {
    if (!groupedByModule[a.moduleId]) groupedByModule[a.moduleId] = []
    groupedByModule[a.moduleId].push(a)
  })

  const handleGenerateResumen = async () => {
    setGeneratingResumen(true)
    setResumenError('')
    try {
      const res = await onGenerateResumen(result.id)
      setDraftResumen(res)
    } catch (err) {
      setResumenError(err?.message || 'No se pudo generar los antecedentes con IA. Inténtalo de nuevo.')
    } finally {
      setGeneratingResumen(false)
    }
  }

  const handleSaveResumen = async () => {
    const ok = await onSaveResumen(draftResumen)
    if (ok) {
      setDraftResumen(null)
      setResumenError('')
    }
  }

  const startEditResumen = () => {
    setDraftResumen(result?.resumenAnamnesis ?? '')
    setResumenError('')
  }

  const startEditObs = () => {
    setDraftObs({
      diagnostico: result?.diagnostico ?? ''
    })
    setEditingObs(true)
  }

  const cancelEditObs = () => {
    setEditingObs(false)
    setDraftObs({ diagnostico: '' })
  }

  const handleSaveObs = async () => {
    setSavingObs(true)
    try {
      const ok = await onSaveObservaciones(draftObs)
      if (ok) {
        setEditingObs(false)
      }
    } finally {
      setSavingObs(false)
    }
  }

  const startEditDescripcion = () => {
    const autoTexts = answers.filter(a => a.reportText).map(a => a.reportText)
    const initial = result?.descripcionResultados || autoTexts.join('\n\n')
    setDraftDescripcion(initial)
    setEditingDescripcion(true)
  }

  const cancelEditDescripcion = () => {
    setEditingDescripcion(false)
    setDraftDescripcion('')
  }

  const handleSaveDescripcion = async () => {
    setSavingDescripcion(true)
    try {
      const ok = await onSaveDescripcionResultados(draftDescripcion)
      if (ok) {
        setEditingDescripcion(false)
      }
    } finally {
      setSavingDescripcion(false)
    }
  }

  const handlePreviewAnamnesis = async () => {
    if (!anamnesis?.templateId) return
    setLoadingTemplate(true)
    try {
      const template = await anamnesisService.getTemplateById(anamnesis.templateId)
      setAnamnesisTemplate(template)
      setShowAnamnesisModal(true)
    } catch {
      setAnamnesisTemplate(null)
    } finally {
      setLoadingTemplate(false)
    }
  }

  const getAnswerValue = (questionId) => {
    const answer = anamnesis?.answers?.find(a => a.questionId === questionId)
    return answer?.value || ''
  }

  const resolveAnswerDisplay = (question) => {
    const raw = getAnswerValue(question.questionId)
    if (!raw) return null
    if (question.type === 'boolean') return raw === 'true' ? 'Sí' : 'No'
    if (question.type === 'select' && question.options?.length) {
      const opt = question.options.find(o => o.value === raw)
      return opt?.label || raw
    }
    return raw
  }

  const autoResize = (el) => {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6 print:hidden">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft size={16} /> Volver
        </button>
        <button
          onClick={onDownloadPdf}
          disabled={downloading}
          className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg text-sm font-medium transition-colors ${
            downloading
              ? 'bg-indigo-400 cursor-wait'
              : 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer'
          }`}
        >
          <Download size={18} className={downloading ? 'animate-bounce' : ''} />
          {downloading ? 'Generando PDF...' : 'Descargar PDF'}
        </button>
      </div>

      <div id="result-content">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-8">
        <div className="px-6 py-5 bg-indigo-50 border-b border-indigo-100">
          <h1 className="text-xl font-bold text-indigo-900">INFORME DE EVALUACIÓN</h1>
          <p className="text-sm text-indigo-600 font-medium mt-1">{result?.testName || 'ADOS-2'}</p>
        </div>

        <div data-pdf-section="primera-pagina">
        {/* Section 1: IDENTIFICACIÓN */}
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">1. IDENTIFICACIÓN</h2>
          <div className="space-y-2 text-sm">
            <div className="flex">
              <span className="text-gray-500 w-40 shrink-0 font-medium">Nombre:</span>
              <span className="text-gray-900">{result?.patientName || '—'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-500 w-40 shrink-0 font-medium">RUT:</span>
              <span className="text-gray-900">{result?.patientRut || '—'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-500 w-40 shrink-0 font-medium">Fecha de nacimiento:</span>
              <span className="text-gray-900">{result?.patientBirthDate ? formatDate(result.patientBirthDate) : '—'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-500 w-40 shrink-0 font-medium">Edad:</span>
              <span className="text-gray-900">{age !== null ? `${age} años` : '—'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-500 w-40 shrink-0 font-medium">Género:</span>
              <span className="text-gray-900">{result?.patientSexo || '—'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-500 w-40 shrink-0 font-medium">Fecha de evaluación:</span>
              <span className="text-gray-900">{result?.date ? formatDate(result.date) : '—'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-500 w-40 shrink-0 font-medium">Examinadora:</span>
              <span className="text-gray-900">{result?.evaluatorName || '—'}</span>
            </div>
          </div>
        </div>

        {/* Section 2: ANTECEDENTES */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">2. ANTECEDENTES</h2>
            <div className="flex items-center gap-2 print:hidden">
              {anamnesis && (
                <button
                  onClick={handlePreviewAnamnesis}
                  disabled={loadingTemplate}
                  className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                >
                  {loadingTemplate ? <Loader size={14} className="animate-spin" /> : <Eye size={14} />}
                  Ver anamnesis
                </button>
              )}
              {draftResumen === null && (
                <button
                  onClick={startEditResumen}
                  className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  <Edit3 size={14} /> Editar
                </button>
              )}
              <button
                onClick={handleGenerateResumen}
                disabled={generatingResumen}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                  generatingResumen
                    ? 'bg-indigo-100 text-indigo-400 cursor-wait'
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                }`}
              >
                {generatingResumen ? (
                  <>
                    <Loader size={14} className="animate-spin" /> Generando con IA...
                  </>
                ) : (
                  <>
                    <Sparkles size={14} /> Generar con IA
                  </>
                )}
              </button>
            </div>
          </div>

          {resumenError && (
            <div className="mb-3 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{resumenError}</span>
            </div>
          )}

          {draftResumen !== null ? (
            <div className="space-y-2">
              <textarea
                value={draftResumen}
                onChange={e => { setDraftResumen(e.target.value); if (resumenError) setResumenError('') }}
                ref={el => { if (el) autoResize(el) }}
                onInput={e => autoResize(e.target)}
                rows={8}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none overflow-hidden"
              />
              <div className="flex justify-end gap-2 print:hidden">
                <button
                  onClick={() => setDraftResumen(null)}
                  className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                >
                  <X size={14} /> Cancelar
                </button>
                <button
                  onClick={handleSaveResumen}
                  disabled={!draftResumen?.trim()}
                  className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed"
                >
                  <Save size={14} /> Guardar antecedentes
                </button>
              </div>
            </div>
          ) : result?.resumenAnamnesis ? (
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{result.resumenAnamnesis}</p>
          ) : (
            <p className="text-sm text-gray-400 italic">Sin antecedentes registrados. Usa "Generar con IA" para crear un borrador.</p>
          )}
        </div>
        </div>

        {/* Section 3: RESULTADO CUALITATIVO */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">3. RESULTADO CUALITATIVO</h2>
            {!editingDescripcion && (
              <button
                onClick={startEditDescripcion}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium print:hidden"
              >
                <Edit3 size={14} /> Editar
              </button>
            )}
          </div>

          {(() => {
            const reportTexts = answers.filter(a => a.reportText)
            const hasDescripcion = !!(result?.descripcionResultados || reportTexts.length)
            const showQualitative = hasDescripcion || result?.clasificacion || editingDescripcion
            if (!showQualitative) {
              return <p className="text-sm text-gray-400 italic">Sin resultados cualitativos registrados</p>
            }
            return (
              <>
                {editingDescripcion ? (
                  <div className="space-y-2 mb-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Descripción de resultados:</label>
                    <textarea
                      value={draftDescripcion}
                      onChange={e => setDraftDescripcion(e.target.value)}
                      ref={el => { if (el) autoResize(el) }}
                      onInput={e => autoResize(e.target)}
                      rows={6}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none overflow-hidden"
                    />
                    <div className="flex justify-end gap-2 print:hidden">
                      <button
                        onClick={cancelEditDescripcion}
                        className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                      >
                        <X size={14} /> Cancelar
                      </button>
                      <button
                        onClick={handleSaveDescripcion}
                        disabled={savingDescripcion}
                        className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed"
                      >
                        <Save size={14} /> {savingDescripcion ? 'Guardando...' : 'Guardar descripción'}
                      </button>
                    </div>
                  </div>
                ) : result?.descripcionResultados ? (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Descripción de resultados</p>
                    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{result.descripcionResultados}</p>
                  </div>
                ) : reportTexts.length > 0 ? (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Descripción de resultados</p>
                    <ul className="space-y-3">
                      {reportTexts.map((a, i) => (
                        <li key={a.id || i} className="text-sm text-gray-800 leading-relaxed">
                          {a.reportText}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {result?.clasificacion && (
                  <p className="text-sm text-gray-800">
                    <span className="font-semibold text-gray-700">Clasificación: </span>
                    <span className="font-semibold">{result.clasificacion}</span>
                  </p>
                )}
              </>
            )
          })()}
        </div>

        {/* Section 4: RESULTADO CUANTITATIVO */}
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">4. RESULTADO CUANTITATIVO</h2>

          {modules.map((mod, idx) => {
            const modAnswers = groupedByModule[mod.moduleId] || []
            return (
              <div key={mod.moduleId} className="mb-6 last:mb-0">
                <h3 className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">{mod.moduleName}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-y border-gray-200">
                        <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Descripción</th>
                        <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500 uppercase w-20">Puntaje</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {modAnswers.map((a, i) => (
                        <tr key={a.id || i} className="hover:bg-gray-50">
                          <td className="px-3 py-2 text-gray-700">{a.questionTitle}</td>
                          <td className="px-3 py-2 text-center">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                              {a.value}
                            </span>
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 font-semibold">
                        <td className="px-3 py-2 text-xs text-gray-600 uppercase tracking-wide">Total {mod.moduleName}</td>
                        <td className="px-3 py-2 text-center text-indigo-700">{mod.total}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}

          {modules.length > 0 && (
            <p className="text-sm text-gray-800 mt-4">
              <span className="font-semibold text-gray-700">Puntuación total global: </span>
              <span className="font-semibold text-indigo-700">{modules.reduce((s, m) => s + m.total, 0)}</span>
            </p>
          )}
        </div>

        {/* Section 5: OBSERVACIONES Y SUGERENCIAS */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">5. OBSERVACIONES Y SUGERENCIAS</h2>
            {!editingObs && (
              <button
                onClick={startEditObs}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium print:hidden"
              >
                <Edit3 size={14} /> Editar
              </button>
            )}
          </div>

          {editingObs ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Observaciones al diagnóstico:</label>
                <textarea
                  value={draftObs.diagnostico}
                  onChange={e => setDraftObs(prev => ({ ...prev, diagnostico: e.target.value }))}
                  ref={el => { if (el) autoResize(el) }}
                  onInput={e => autoResize(e.target)}
                  rows={4}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none overflow-hidden"
                />
              </div>
              <div className="flex justify-end gap-2 print:hidden">
                <button
                  onClick={cancelEditObs}
                  className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                >
                  <X size={14} /> Cancelar
                </button>
                <button
                  onClick={handleSaveObs}
                  disabled={savingObs}
                  className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed"
                >
                  <Save size={14} /> {savingObs ? 'Guardando...' : 'Guardar observaciones'}
                </button>
              </div>
            </div>
          ) : (() => {
            const items = [
              { label: 'Observaciones al diagnóstico:', value: result?.diagnostico }
            ].filter(i => i.value)

            if (items.length === 0) {
              return <p className="text-sm text-gray-400 italic">Sin observaciones registradas</p>
            }

            return (
              <div className="space-y-4">
                {items.map(item => (
                  <div key={item.label}>
                    <p className="text-sm font-semibold text-gray-700 mb-1">{item.label}</p>
                    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{item.value}</p>
                  </div>
                ))}
              </div>
            )
          })()}
        </div>

        {/* Firmas */}
        <div data-pdf-section="firmas" className="px-6 py-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">FIRMAS</h2>
            <button onClick={onEditFirmas} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium pdf-hide">
              <Edit3 size={14} /> Editar firmas
            </button>
          </div>
          {(result?.firmas?.length || 0) > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {result.firmas.sort((a, b) => a.orden - b.orden).map(f => (
                <div key={f.id} className="text-center">
                  {f.imagenBase64 ? (
                    <img src={f.imagenBase64} alt="Firma" className="h-16 object-contain mx-auto mb-2" />
                  ) : (
                    <div className="h-12 flex items-center justify-center">
                      <span className="text-xs text-gray-400 italic">Sin imagen</span>
                    </div>
                  )}
                  <p className="text-sm font-semibold text-gray-900">{f.nombre}</p>
                  {f.cargo && <p className="text-xs text-gray-500">{f.cargo}</p>}
                  {f.textoExtra && <p className="text-xs text-gray-400">{f.textoExtra}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">Sin firmas registradas</p>
          )}
        </div>
      </div>

      <Modal open={showAnamnesisModal} onClose={() => { setShowAnamnesisModal(false); setAnamnesisTemplate(null) }} title="Anamnesis del paciente" size="3xl">
        {!anamnesisTemplate ? (
          <p className="text-sm text-gray-400 italic">Cargando...</p>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm pb-3 border-b border-gray-100">
              <span><span className="font-medium text-gray-500">Paciente:</span> <span className="text-gray-900">{result?.patientName || '—'}</span></span>
              <span><span className="font-medium text-gray-500">RUT:</span> <span className="text-gray-900">{result?.patientRut || '—'}</span></span>
              <span><span className="font-medium text-gray-500">Edad:</span> <span className="text-gray-900">{age !== null ? `${age} años` : '—'}</span></span>
            </div>
            <div className="space-y-5 max-h-[60vh] overflow-y-auto">
              {(anamnesisTemplate.modules || [])
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map(mod => {
                  const answered = (mod.questions || [])
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map(q => ({ question: q, display: resolveAnswerDisplay(q) }))
                    .filter(item => item.display)
                  if (!answered.length) return null
                  return (
                    <div key={mod.id}>
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 border-b border-gray-100 pb-1">{mod.name}</h4>
                      <div className="space-y-3">
                        {answered.map(({ question, display }) => (
                          <div key={question.questionId} className="text-sm">
                            <p className="font-medium text-gray-700">{question.label}</p>
                            <p className="text-gray-900 pl-0">R: {display}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              {(anamnesisTemplate.questions || [])
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map(q => ({ question: q, display: resolveAnswerDisplay(q) }))
                .filter(item => item.display)
                .length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 border-b border-gray-100 pb-1">Otros</h4>
                  <div className="space-y-3">
                    {(anamnesisTemplate.questions || [])
                      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                      .map(q => ({ question: q, display: resolveAnswerDisplay(q) }))
                      .filter(item => item.display)
                      .map(({ question, display }) => (
                        <div key={question.questionId} className="text-sm">
                          <p className="font-medium text-gray-700">{question.label}</p>
                          <p className="text-gray-900 pl-0">R: {display}</p>
                        </div>
                      ))
                    }
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
    </div>
  )
}
