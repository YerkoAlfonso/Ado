import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TestList from '../components/tests/TestList'
import TestForm from '../components/tests/TestForm'
import Modal from '../components/layout/Modal'
import testService from '../services/testService'

export default function TestsPage() {
  const navigate = useNavigate()
  const [tests, setTests] = useState(testService.getAllTests())
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTest, setEditingTest] = useState(null)

  const refresh = () => setTests(testService.getAllTests())

  const handleNew = () => {
    setEditingTest(null)
    setModalOpen(true)
  }

  const handleSubmit = (data) => {
    if (editingTest) {
      testService.updateTest(editingTest.id, data)
    } else {
      testService.createTest(data)
    }
    setModalOpen(false)
    setEditingTest(null)
    refresh()
  }

  const handleDelete = (test) => {
    if (window.confirm(`¿Eliminar la prueba "${test.name}" y todos sus módulos y preguntas?`)) {
      testService.deleteTest(test.id)
      refresh()
    }
  }

  const handleSelect = (test) => {
    navigate(`/tests/${test.id}`)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Pruebas</h2>
      <TestList tests={tests} onSelect={handleSelect} onNew={handleNew} onDelete={handleDelete} />
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditingTest(null) }} title={editingTest ? 'Editar Prueba' : 'Nueva Prueba'}>
        <TestForm test={editingTest} onSubmit={handleSubmit} onCancel={() => { setModalOpen(false); setEditingTest(null) }} />
      </Modal>
    </div>
  )
}
