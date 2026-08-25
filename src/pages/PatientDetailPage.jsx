import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, Mail, Phone, MapPin, Calendar, User, FileText, ClipboardPenLine, Pencil } from 'lucide-react'
import patientService from '../services/patientService'
import resultService from '../services/resultService'
import anamnesisService from '../services/anamnesisService'
import { formatDate } from '../utils/helpers'
import Modal from '../components/layout/Modal'
import PatientForm from '../components/patients/PatientForm'
import { useToast } from '../components/ui/Toast'

export default function PatientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [patient, setPatient] = useState(null)
  const [results, setResults] = useState([])
  const [anamnesisRecords, setAnamnesisRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)

  useEffect(() => {
    Promise.all([
      patientService.getById(id),
      resultService.getByPatient(id),
      anamnesisService.getByPatient(id)
    ]).then(([p, r, a]) => {
      if (!p) { navigate('/patients'); return }
      setPatient(p)
      setResults(r || [])
      setAnamnesisRecords(a ? (Array.isArray(a) ? a : [a]) : [])
    }).catch(() => navigate('/patients'))
      .finally(() => setLoading(false))
  }, [id])

  const toggleInformeEnviado = async (resultId, currentValue) => {
    const newValue = !currentValue
    setResults(prev => prev.map(r =>
      r.id === resultId ? { ...r, informeEnviado: newValue } : r
    ))
    try {
      await resultService.saveInformeEnviado(resultId, newValue)
      toast.success(newValue ? 'Marcado como enviado.' : 'Desmarcado como enviado.')
    } catch {
      setResults(prev => prev.map(r =>
        r.id === resultId ? { ...r, informeEnviado: currentValue } : r
      ))
      toast.error('No se pudo actualizar el estado.')
    }
  }

  const handleEditSubmit = async (data) => {
    try {
      await patientService.update(id, data)
      const updated = await patientService.getById(id)
      setPatient(updated)
      setShowEditModal(false)
      toast.success('Paciente actualizado correctamente.')
    } catch {
      toast.error('No se pudo guardar el paciente.')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (!patient) return null

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/patients')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={18} />
          Volver a Pacientes
        </button>
        <button
          onClick={() => setShowEditModal(true)}
          className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          <Pencil size={16} />
          Editar paciente
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Datos Personales</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <User className="text-gray-400 mt-0.5 shrink-0" size={18} />
                <div>
                  <p className="text-sm text-gray-500">Nombre</p>
                  <p className="font-medium text-gray-900">{patient.name}</p>
                </div>
              </div>
              {patient.rut && (
                <div className="flex items-start gap-3">
                  <FileText className="text-gray-400 mt-0.5 shrink-0" size={18} />
                  <div>
                    <p className="text-sm text-gray-500">RUT</p>
                    <p className="font-medium text-gray-900">{patient.rut}</p>
                  </div>
                </div>
              )}
              {patient.sexo && (
                <div className="flex items-start gap-3">
                  <User className="text-gray-400 mt-0.5 shrink-0" size={18} />
                  <div>
                    <p className="text-sm text-gray-500">Sexo</p>
                    <p className="font-medium text-gray-900">{patient.sexo}</p>
                  </div>
                </div>
              )}
              {patient.birthDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="text-gray-400 mt-0.5 shrink-0" size={18} />
                  <div>
                    <p className="text-sm text-gray-500">Fecha de Nacimiento</p>
                    <p className="font-medium text-gray-900">{formatDate(patient.birthDate)}</p>
                  </div>
                </div>
              )}
              {patient.comunaName && (
                <div className="flex items-start gap-3">
                  <MapPin className="text-gray-400 mt-0.5 shrink-0" size={18} />
                  <div>
                    <p className="text-sm text-gray-500">Comuna</p>
                    <p className="font-medium text-gray-900">{patient.comunaName}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Calendar className="text-gray-400 mt-0.5 shrink-0" size={18} />
                <div>
                  <p className="text-sm text-gray-500">Creado</p>
                  <p className="font-medium text-gray-900">{formatDate(patient.createdAt)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Información de Contacto</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Mail className="text-gray-400 mt-0.5 shrink-0" size={18} />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{patient.email1 || 'No registrado'}</p>
                  {patient.email2 && <p className="font-medium text-gray-900">{patient.email2}</p>}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="text-gray-400 mt-0.5 shrink-0" size={18} />
                <div>
                  <p className="text-sm text-gray-500">Teléfono</p>
                  <p className="font-medium text-gray-900">{patient.phone || 'No registrado'}</p>
                </div>
              </div>
            </div>

            {patient.requiereApoderado && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Apoderado</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {patient.apoderadoNombre && (
                    <div>
                      <p className="text-sm text-gray-500">Nombre</p>
                      <p className="font-medium text-gray-900">{patient.apoderadoNombre}</p>
                    </div>
                  )}
                  {patient.apoderadoRut && (
                    <div>
                      <p className="text-sm text-gray-500">RUT</p>
                      <p className="font-medium text-gray-900">{patient.apoderadoRut}</p>
                    </div>
                  )}
                  {patient.apoderadoTelefono && (
                    <div>
                      <p className="text-sm text-gray-500">Teléfono</p>
                      <p className="font-medium text-gray-900">{patient.apoderadoTelefono}</p>
                    </div>
                  )}
                  {patient.apoderadoEmail && (
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{patient.apoderadoEmail}</p>
                    </div>
                  )}
                  {patient.apoderadoParentesco && (
                    <div>
                      <p className="text-sm text-gray-500">Parentesco</p>
                      <p className="font-medium text-gray-900">{patient.apoderadoParentesco}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Evaluaciones</h2>

            {results.length === 0 && anamnesisRecords.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="mx-auto mb-2" size={40} />
                <p>No hay evaluaciones registradas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {results.map(r => (
                  <div key={r.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText size={14} className="text-indigo-500 shrink-0" />
                        <span className="font-medium text-gray-900 text-sm truncate">{r.testName}</span>
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                          r.status === 'complete'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-yellow-50 text-yellow-700'
                        }`}>
                          {r.status === 'complete' ? 'Completada' : 'Pendiente'}
                        </span>
                      </div>
                      <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
                        <span className="text-xs text-gray-500">Enviado</span>
                        <div className="relative">
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={r.informeEnviado}
                            onChange={() => toggleInformeEnviado(r.id, r.informeEnviado)}
                          />
                          <div className={`block w-8 h-4 rounded-full transition-colors ${
                            r.informeEnviado ? 'bg-green-500' : 'bg-gray-300'
                          }`} />
                          <div className={`absolute left-0.5 top-0.5 bg-white w-3 h-3 rounded-full transition-transform shadow-sm ${
                            r.informeEnviado ? 'translate-x-4' : 'translate-x-0'
                          }`} />
                        </div>
                      </label>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <p className="text-xs text-gray-500">{formatDate(r.date)}</p>
                      <div className="flex items-center gap-2">
                        {r.status === 'complete' ? (
                          <button
                            onClick={() => navigate(`/results/${r.id}`)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100 transition-colors"
                          >
                            <Download size={12} />
                            Descargar
                          </button>
                        ) : (
                          <button
                            onClick={() => navigate(`/take-test?resume=${r.id}`)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100 transition-colors"
                          >
                            <ClipboardPenLine size={12} />
                            Retomar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {anamnesisRecords.map(a => (
                  <div key={a.id} className="p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                    <div className="flex items-start gap-2">
                      <ClipboardPenLine size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-medium text-gray-900 text-sm truncate">{a.templateName}</span>
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                            Anamnesis
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{formatDate(a.createdAt)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/anamnesis/${a.patientId}`)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-600 bg-white rounded-md hover:bg-emerald-50 transition-colors border border-emerald-200 mt-2"
                    >
                      <FileText size={12} />
                      Ver Anamnesis
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={showEditModal} onClose={() => setShowEditModal(false)} title="Editar paciente">
        <PatientForm patient={patient} onSubmit={handleEditSubmit} onCancel={() => setShowEditModal(false)} />
      </Modal>
    </div>
  )
}
