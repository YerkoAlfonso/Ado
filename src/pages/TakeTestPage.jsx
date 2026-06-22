import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardPlus } from 'lucide-react'
import TestRunner from '../components/results/TestRunner'
import patientService from '../services/patientService'
import testService from '../services/testService'
import resultService from '../services/resultService'

export default function TakeTestPage() {
  const navigate = useNavigate()
  const [patients] = useState(patientService.getAll())
  const [tests] = useState(testService.getAllTests())
  const [selectedPatient, setSelectedPatient] = useState('')
  const [selectedTest, setSelectedTest] = useState('')
  const [resultId, setResultId] = useState(null)
  const [started, setStarted] = useState(false)
  const [completed, setCompleted] = useState(false)

  const test = tests.find(t => t.id === selectedTest)
  const modules = test ? testService.getModulesByTest(test.id) : []
  const questionsByModule = {}
  modules.forEach(m => {
    questionsByModule[m.id] = testService.getQuestionsByModule(m.id)
  })

  const handleStart = () => {
    if (!selectedPatient || !selectedTest) return
    const result = resultService.create({
      patientId: selectedPatient,
      testId: selectedTest
    })
    setResultId(result.id)
    setStarted(true)
  }

  const handleSaveAnswer = (data) => {
    resultService.saveAnswer(data)
  }

  const handleComplete = () => {
    if (resultId) {
      resultService.complete(resultId)
      setCompleted(true)
    }
  }

  const handleBack = () => {
    setStarted(false)
    setCompleted(false)
    setResultId(null)
  }

  if (completed) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-6">
          <ClipboardPlus size={32} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Prueba completada</h2>
        <p className="text-gray-500 mb-8">Las respuestas han sido guardadas exitosamente.</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => navigate(`/results/${resultId}`)}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
          >
            Ver resultado
          </button>
          <button
            onClick={handleBack}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
          >
            Nueva evaluación
          </button>
        </div>
      </div>
    )
  }

  if (started && test && resultId) {
    return (
      <TestRunner
        test={test}
        modules={modules}
        questionsByModule={questionsByModule}
        resultId={resultId}
        onSaveAnswer={handleSaveAnswer}
        onComplete={handleComplete}
        onBack={handleBack}
      />
    )
  }

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Tomar Prueba</h2>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Paciente</label>
          <select
            value={selectedPatient}
            onChange={e => setSelectedPatient(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
          >
            <option value="">— Seleccionar —</option>
            {patients.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Prueba</label>
          <select
            value={selectedTest}
            onChange={e => setSelectedTest(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
          >
            <option value="">— Seleccionar —</option>
            {tests.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        {selectedTest && selectedPatient && (
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            <p><span className="font-medium">Paciente:</span> {patients.find(p => p.id === selectedPatient)?.name}</p>
            <p><span className="font-medium">Prueba:</span> {test?.name}</p>
            <p><span className="font-medium">Módulos:</span> {modules.length}</p>
            <p><span className="font-medium">Preguntas totales:</span> {
              modules.reduce((sum, m) => sum + (questionsByModule[m.id]?.length || 0), 0)
            }</p>
          </div>
        )}

        <button
          onClick={handleStart}
          disabled={!selectedPatient || !selectedTest}
          className="w-full py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors"
        >
          Comenzar evaluación
        </button>
      </div>
    </div>
  )
}
