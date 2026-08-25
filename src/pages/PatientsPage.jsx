import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PatientList from '../components/patients/PatientList'
import PatientForm from '../components/patients/PatientForm'
import Modal from '../components/layout/Modal'
import patientService from '../services/patientService'
import resultService from '../services/resultService'
import { useToast } from '../components/ui/Toast'

export default function PatientsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [patients, setPatients] = useState([])
  const [resultsByPatient, setResultsByPatient] = useState({})
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)

  const load = async () => {
    const [p, r] = await Promise.all([
      patientService.getAll(),
      resultService.getAll()
    ])
    setPatients(p)
    const map = {}
    r.forEach(ri => {
      if (!map[ri.patientId]) map[ri.patientId] = { total: 0, completed: 0 }
      map[ri.patientId].total++
      if (ri.status === 'complete') map[ri.patientId].completed++
    })
    setResultsByPatient(map)
  }

  useEffect(() => { load() }, [])

  const handleNew = () => {
    setEditingPatient(null)
    setModalOpen(true)
  }

  const handleEdit = (patient) => {
    setEditingPatient(patient)
    setModalOpen(true)
  }

  const handleSubmit = async (data) => {
    try {
      if (editingPatient) {
        await patientService.update(editingPatient.id, data)
        toast.success('Paciente actualizado correctamente.')
      } else {
        await patientService.create(data)
        toast.success('Paciente creado correctamente.')
      }
      setModalOpen(false)
      setEditingPatient(null)
      load()
    } catch {
      toast.error('No se pudo guardar el paciente.')
    }
  }

  const handleDelete = async (patient) => {
    if (window.confirm(`¿Eliminar a ${patient.name}?`)) {
      try {
        await patientService.delete(patient.id)
        toast.success('Paciente eliminado correctamente.')
        load()
      } catch {
        toast.error('No se pudo eliminar el paciente.')
      }
    }
  }

  const handleViewResults = (patient) => {
    navigate(`/results?patientId=${patient.id}`)
  }

  const handleViewAnamnesis = (patient) => {
    navigate(`/anamnesis/${patient.id}`)
  }

  const handleSelect = (patient) => {
    navigate(`/patients/${patient.id}`)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Pacientes</h2>
      <PatientList
        patients={patients}
        resultsByPatient={resultsByPatient}
        onSelect={handleSelect}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onNew={handleNew}
        onViewResults={handleViewResults}
        onViewAnamnesis={handleViewAnamnesis}
      />
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditingPatient(null) }} title={editingPatient ? 'Editar Paciente' : 'Nuevo Paciente'}>
        <PatientForm patient={editingPatient} onSubmit={handleSubmit} onCancel={() => { setModalOpen(false); setEditingPatient(null) }} />
      </Modal>
    </div>
  )
}
