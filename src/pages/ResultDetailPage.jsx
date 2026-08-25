import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ResultView from '../components/results/ResultView'
import SignatureManager from '../components/results/SignatureManager'
import resultService from '../services/resultService'
import { useToast } from '../components/ui/Toast'

export default function ResultDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [result, setResult] = useState(null)
  const [anamnesis, setAnamnesis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [showSignatureManager, setShowSignatureManager] = useState(false)

  useEffect(() => {
    resultService.getById(id).then(async r => {
      if (!r) { navigate('/results'); return }
      setResult(r)

      try {
        const { api } = await import('../services/api')
        const anam = await api.get(`/anamnesis/by-patient/${r.patientId}`)
        setAnamnesis(anam)
      } catch {
        setAnamnesis(null)
      }

      setLoading(false)
    })
  }, [id])

  const handleGenerateResumen = async () => {
    try {
      const res = await resultService.generateResumen(id)
      return res.resumenAnamnesis
    } catch (err) {
      const message = err?.message || 'No se pudo generar los antecedentes con IA. Inténtalo de nuevo.'
      toast.error(message)
      throw new Error(message, { cause: err })
    }
  }

  const handleSaveResumen = async (text) => {
    try {
      await resultService.saveResumenAnamnesis(id, text)
      setResult(prev => ({ ...prev, resumenAnamnesis: text }))
      toast.success('Antecedentes guardados correctamente.')
      return true
    } catch (err) {
      console.error('Error al guardar antecedentes:', err)
      toast.error('No se pudo guardar los antecedentes.')
      return false
    }
  }

  const handleDownloadPdf = async () => {
    setDownloading(true)
    try {
      const blob = await resultService.downloadPdf(id)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `resultado-${result?.patientName?.replace(/\s+/g, '_') || id}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('PDF descargado correctamente.')
    } catch (err) {
      console.error('Error al generar PDF:', err)
      toast.error('Ocurrió un error al generar el PDF. Revisa la consola para más detalles.')
    } finally {
      setDownloading(false)
    }
  }

  const handleSaveFirmas = async (firmas) => {
    try {
      const saved = await resultService.saveFirmas(id, firmas)
      setResult(prev => ({ ...prev, firmas: saved }))
      setShowSignatureManager(false)
      toast.success('Firmas guardadas correctamente.')
    } catch (err) {
      console.error('Error al guardar firmas:', err)
      toast.error('Error al guardar las firmas.')
    }
  }

  const handleSaveObservaciones = async (data) => {
    try {
      const updated = await resultService.saveDiagnostico(id, {
        diagnostico: data.diagnostico,
        clasificacion: result?.clasificacion || null
      })
      setResult(prev => ({
        ...prev,
        diagnostico: updated?.diagnostico ?? data.diagnostico,
        clasificacion: updated?.clasificacion ?? prev?.clasificacion
      }))
      toast.success('Observaciones guardadas correctamente.')
      return true
    } catch (err) {
      console.error('Error al guardar observaciones:', err)
      toast.error('No se pudo guardar las observaciones.')
      return false
    }
  }

  const handleSaveDescripcionResultados = async (descripcion) => {
    try {
      await resultService.saveDescripcionResultados(id, descripcion)
      setResult(prev => ({ ...prev, descripcionResultados: descripcion }))
      toast.success('Descripción guardada correctamente.')
      return true
    } catch (err) {
      console.error('Error al guardar la descripción:', err)
      toast.error('No se pudo guardar la descripción.')
      return false
    }
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  return (
    <>
      <ResultView
        result={result}
        modules={result.moduleScores || []}
        answers={result.answers || []}
        anamnesis={anamnesis}
        downloading={downloading}
        onDownloadPdf={handleDownloadPdf}
        onBack={() => navigate('/results')}
        onEditFirmas={() => setShowSignatureManager(true)}
        onGenerateResumen={handleGenerateResumen}
        onSaveResumen={handleSaveResumen}
        onSaveObservaciones={handleSaveObservaciones}
        onSaveDescripcionResultados={handleSaveDescripcionResultados}
      />
      {showSignatureManager && (
        <SignatureManager
          firmas={result?.firmas || []}
          onSave={handleSaveFirmas}
          onClose={() => setShowSignatureManager(false)}
        />
      )}
    </>
  )
}