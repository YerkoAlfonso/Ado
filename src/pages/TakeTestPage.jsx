import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import SearchableSelect from '../components/ui/SearchableSelect'
import TestRunner from '../components/results/TestRunner'
import patientService from '../services/patientService'
import userService from '../services/userService'
import testService from '../services/testService'
import resultService from '../services/resultService'

export default function TakeTestPage() {
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  const [patients, setPatients] = useState([])
  const [users, setUsers] = useState([])
  const [tests, setTests] = useState([])
  const [selectedPatient, setSelectedPatient] = useState('')
  const [selectedEvaluator, setSelectedEvaluator] = useState(currentUser?.id || '')
  const [applicationDate, setApplicationDate] = useState(new Date().toISOString().split('T')[0])
  const [colegio, setColegio] = useState('')
  const [selectedTest, setSelectedTest] = useState('')
  const [resultId, setResultId] = useState(null)
  const [resultMeta, setResultMeta] = useState(null)
  const [started, setStarted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [testData, setTestData] = useState(null)

  useEffect(() => {
    Promise.all([
      patientService.getAll(),
      userService.getAll(),
      testService.getAllTests()
    ]).then(([p, u, t]) => {
      setPatients(p)
      setUsers(u)
      setTests(t)
    })
  }, [])

  const handleStart = async () => {
    if (!selectedPatient || !selectedTest) return
    const result = await resultService.create({
      patientId: selectedPatient,
      testId: selectedTest,
      evaluatorId: selectedEvaluator || undefined,
      colegio: colegio || undefined,
      date: applicationDate
    })
    const test = await testService.getTestById(selectedTest)
    const patient = patients.find(p => p.id === selectedPatient)
    const evaluator = users.find(u => u.id === selectedEvaluator)
    setTestData(test)
    setResultId(result.id)
    setResultMeta({
      patientName: patient?.name || '',
      evaluatorName: evaluator ? `${evaluator.nombre} ${evaluator.apellidoPaterno || ''}`.trim() : '',
      date: applicationDate,
      colegio
    })
    setStarted(true)
  }

  const handleSaveAnswer = async (data) => {
    await resultService.saveAnswer(data)
  }

  const handleComplete = async () => {
    if (resultId) {
      await resultService.complete(resultId)
      setCompleted(true)
    }
  }

  const handleBack = () => {
    setStarted(false)
    setCompleted(false)
    setResultId(null)
    setTestData(null)
    setResultMeta(null)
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

  if (started && testData && resultId) {
    return (
      <TestRunner
        test={testData}
        resultMeta={resultMeta}
        modules={testData.modules || []}
        resultId={resultId}
        onSaveAnswer={handleSaveAnswer}
        onComplete={handleComplete}
        onBack={handleBack}
      />
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Tomar Prueba</h2>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Aplicación <span className="text-red-500">*</span></label>
          <input
            type="date"
            value={applicationDate}
            onChange={e => setApplicationDate(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Colegio</label>
          <input
            type="text"
            value={colegio}
            onChange={e => setColegio(e.target.value)}
            placeholder="Nombre del colegio o institución"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Examen a Aplicar <span className="text-red-500">*</span></label>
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

        {selectedPatient && selectedTest && (
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600 space-y-1">
            <p><span className="font-medium">Paciente:</span> {patients.find(p => p.id === selectedPatient)?.name}</p>
            <p><span className="font-medium">Evaluador:</span> {(() => { const u = users.find(u => u.id === selectedEvaluator); return u ? `${u.nombre} ${u.apellidoPaterno || ''}`.trim() : '—' })()}</p>
            <p><span className="font-medium">Fecha:</span> {new Date(applicationDate).toLocaleDateString('es-CL')}</p>
            {colegio && <p><span className="font-medium">Colegio:</span> {colegio}</p>}
            <p><span className="font-medium">Examen:</span> {tests.find(t => t.id === selectedTest)?.name}</p>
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
