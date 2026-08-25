import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, FileText } from 'lucide-react'
import Modal from '../components/layout/Modal'
import anamnesisService from '../services/anamnesisService'
import { useToast } from '../components/ui/Toast'

export default function AnamnesisTemplatesPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [templates, setTemplates] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })

  const load = async () => setTemplates(await anamnesisService.getAllTemplates())
  useEffect(() => { load() }, [])

  const handleNew = () => {
    setEditingTemplate(null)
    setForm({ name: '', description: '' })
    setModalOpen(true)
  }

  const handleEdit = (t) => {
    setEditingTemplate(t)
    setForm({ name: t.name, description: t.description || '' })
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingTemplate) {
        await anamnesisService.updateTemplate(editingTemplate.id, form)
        toast.success('Plantilla actualizada correctamente.')
      } else {
        await anamnesisService.createTemplate(form)
        toast.success('Plantilla creada correctamente.')
      }
      setModalOpen(false)
      load()
    } catch {
      toast.error('No se pudo guardar la plantilla.')
    }
  }

  const handleDelete = async (t) => {
    if (window.confirm(`¿Eliminar la plantilla "${t.name}"?`)) {
      try {
        await anamnesisService.deleteTemplate(t.id)
        toast.success('Plantilla eliminada correctamente.')
        load()
      } catch {
        toast.error('No se pudo eliminar la plantilla.')
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Plantillas de Anamnesis</h2>
        <button
          onClick={handleNew}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium"
        >
          <Plus size={18} />
          Nueva Plantilla
        </button>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <FileText className="mx-auto mb-3" size={48} />
          <p>No hay plantillas. Crea la primera para comenzar.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map(t => (
            <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <div className="mb-3">
                <h3 className="font-semibold text-gray-900">{t.name}</h3>
                {t.description && <p className="text-sm text-gray-500 mt-1">{t.description}</p>}
                <p className="text-xs text-gray-400 mt-2">{t.questionCount} preguntas</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/anamnesis/templates/${t.id}`)}
                  className="flex-1 px-3 py-2 text-sm font-medium text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100"
                >
                  Editar preguntas
                </button>
                <button onClick={() => handleEdit(t)} className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-gray-100">
                  <Pencil size={16} />
                </button>
                <button onClick={() => handleDelete(t)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-gray-100">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingTemplate ? 'Editar Plantilla' : 'Nueva Plantilla'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input
              type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700">
              {editingTemplate ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
