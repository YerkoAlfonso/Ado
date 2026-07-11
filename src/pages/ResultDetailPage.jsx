import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ResultView from '../components/results/ResultView'
import resultService from '../services/resultService'
import { generatePdf } from '../utils/pdfGenerator'

export default function ResultDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    resultService.getById(id).then(r => {
      if (!r) { navigate('/results'); return }
      setResult(r)
      setLoading(false)
    })
  }, [id])

  const handleDownloadPdf = () => {
    generatePdf('result-content', `resultado-${result?.patientName?.replace(/\s+/g, '_') || id}`)
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  return (
    <ResultView
      result={result}
      modules={result.moduleScores || []}
      answers={result.answers || []}
      onDownloadPdf={handleDownloadPdf}
      onBack={() => navigate('/results')}
    />
  )
}
