import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PatientList from '../components/patients/PatientList'
import PatientForm from '../components/patients/PatientForm'
import Modal from '../components/layout/Modal'
import patientService from '../services/patientService'
import resultService from '../services/resultService'

export default function PatientsPage() {
  const navigate = useNavigate()
  const [patients, setPatients] = useState(patientService.getAll())
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)

  const results = resultService.getAll()
  const resultsByPatient = {}
  results.forEach(r => {
    if (!resultsByPatient[r.patientId]) {
      resultsByPatient[r.patientId] = { total: 0, completed: 0 }
    }
    resultsByPatient[r.patientId].total++
    if (r.status === 'complete') resultsByPatient[r.patientId].completed++
  })

  const refresh = () => setPatients(patientService.getAll())

  const handleNew = () => {
    setEditingPatient(null)
    setModalOpen(true)
  }

  const handleEdit = (patient) => {
    setEditingPatient(patient)
    setModalOpen(true)
  }

  const handleSubmit = (data) => {
    if (editingPatient) {
      patientService.update(editingPatient.id, data)
    } else {
      patientService.create(data)
    }
    setModalOpen(false)
    setEditingPatient(null)
    refresh()
  }

  const handleDelete = (patient) => {
    if (window.confirm(`¿Eliminar a ${patient.name}?`)) {
      patientService.delete(patient.id)
      refresh()
    }
  }

  const handleViewResults = (patient) => {
    navigate(`/results?patientId=${patient.id}`)
  }

  const handleViewAnamnesis = (patient) => {
    navigate(`/anamnesis/${patient.id}`)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Pacientes</h2>
      <PatientList
        patients={patients}
        resultsByPatient={resultsByPatient}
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
