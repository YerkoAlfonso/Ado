import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ResultView from '../components/results/ResultView'
import resultService from '../services/resultService'
import patientService from '../services/patientService'
import testService from '../services/testService'
import { generatePdf } from '../utils/pdfGenerator'

export default function ResultDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [patient, setPatient] = useState(null)
  const [test, setTest] = useState(null)
  const [modules, setModules] = useState([])
  const [questionsByModule, setQuestionsByModule] = useState({})
  const [answers, setAnswers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const r = resultService.getById(id)
    if (!r) { navigate('/results'); return }

    setResult(r)
    setPatient(patientService.getById(r.patientId))
    setTest(testService.getTestById(r.testId))

    const mods = testService.getModulesByTest(r.testId)
    setModules(mods)

    const qbm = {}
    mods.forEach(m => {
      qbm[m.id] = testService.getQuestionsByModule(m.id)
    })
    setQuestionsByModule(qbm)

    setAnswers(resultService.getAnswers(id))
    setLoading(false)
  }, [id])

  const handleDownloadPdf = () => {
    generatePdf('result-content', `resultado-${patient?.name?.replace(/\s+/g, '_') || id}`)
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  return (
    <ResultView
      result={result}
      patient={patient}
      test={test}
      modules={modules}
      questionsByModule={questionsByModule}
      answers={answers}
      onDownloadPdf={handleDownloadPdf}
      onBack={() => navigate('/results')}
    />
  )
}
