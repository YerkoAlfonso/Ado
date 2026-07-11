import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TestList from '../components/tests/TestList'
import TestForm from '../components/tests/TestForm'
import Modal from '../components/layout/Modal'
import testService from '../services/testService'

export default function TestsPage() {
  const navigate = useNavigate()
  const [tests, setTests] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTest, setEditingTest] = useState(null)

  const load = async () => setTests(await testService.getAllTests())
  useEffect(() => { load() }, [])

  const handleNew = () => {
    setEditingTest(null)
    setModalOpen(true)
  }

  const handleSubmit = async (data) => {
    if (editingTest) {
      await testService.updateTest(editingTest.id, data)
    } else {
      await testService.createTest(data)
    }
    setModalOpen(false)
    setEditingTest(null)
    load()
  }

  const handleDelete = async (test) => {
    if (window.confirm(`¿Eliminar la prueba "${test.name}" y todos sus módulos y preguntas?`)) {
      await testService.deleteTest(test.id)
      load()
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
