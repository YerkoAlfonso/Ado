import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TestList from '../components/tests/TestList'
import TestForm from '../components/tests/TestForm'
import Modal from '../components/layout/Modal'
import testService from '../services/testService'
import classificationTableService from '../services/classificationTableService'
import { useToast } from '../components/ui/Toast'

export default function TestsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [tests, setTests] = useState([])
  const [tables, setTables] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTest, setEditingTest] = useState(null)

  const load = async () => {
    const [t, tables] = await Promise.all([testService.getAllTests(), classificationTableService.getAll()])
    setTests(t)
    setTables(tables)
  }
  useEffect(() => { load() }, [])

  const handleNew = () => {
    setEditingTest(null)
    setModalOpen(true)
  }

  const handleEdit = (test) => {
    setEditingTest(test)
    setModalOpen(true)
  }

  const handleSubmit = async (data) => {
    try {
      if (editingTest) {
        await testService.updateTest(editingTest.id, data)
        toast.success('Prueba actualizada correctamente.')
      } else {
        await testService.createTest(data)
        toast.success('Prueba creada correctamente.')
      }
      setModalOpen(false)
      setEditingTest(null)
      load()
    } catch {
      toast.error('No se pudo guardar la prueba.')
    }
  }

  const handleDelete = async (test) => {
    if (window.confirm(`¿Eliminar la prueba "${test.name}" y todos sus módulos y preguntas?`)) {
      try {
        await testService.deleteTest(test.id)
        toast.success('Prueba eliminada correctamente.')
        load()
      } catch {
        toast.error('No se pudo eliminar la prueba.')
      }
    }
  }

  const handleSelect = (test) => {
    navigate(`/tests/${test.id}`)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Pruebas</h2>
      <TestList tests={tests} onSelect={handleSelect} onNew={handleNew} onDelete={handleDelete} onEdit={handleEdit} />
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditingTest(null) }} title={editingTest ? 'Editar Prueba' : 'Nueva Prueba'}>
        <TestForm test={editingTest} tables={tables} onSubmit={handleSubmit} onCancel={() => { setModalOpen(false); setEditingTest(null) }} />
      </Modal>
    </div>
  )
}
