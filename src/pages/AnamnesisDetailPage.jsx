import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AnamnesisForm from '../components/anamnesis/AnamnesisForm'
import patientService from '../services/patientService'
import anamnesisService, { emptyAnamnesis } from '../services/anamnesisService'

export default function AnamnesisDetailPage() {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const [patient, setPatient] = useState(null)
  const [data, setData] = useState(emptyAnamnesis)
  const [existingId, setExistingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const p = patientService.getById(patientId)
    if (!p) { navigate('/anamnesis'); return }
    setPatient(p)

    const existing = anamnesisService.getByPatient(patientId)
    if (existing) {
      const { id, patientId: _, createdAt, updatedAt, ...fields } = existing
      setData(fields)
      setExistingId(existing.id)
    }
    setLoading(false)
  }, [patientId])

  const handleSave = () => {
    setSaving(true)
    setTimeout(() => {
      if (existingId) {
        anamnesisService.update(existingId, data)
      } else {
        const created = anamnesisService.create(patientId, data)
        setExistingId(created.id)
      }
      setSaving(false)
    }, 200)
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  return (
    <AnamnesisForm
      data={data}
      onChange={setData}
      onSave={handleSave}
      onBack={() => navigate('/anamnesis')}
      patientName={patient?.name || '—'}
      saving={saving}
    />
  )
}
