import { useState, useEffect } from 'react'
import { Plus, Table2, Trash2, Pencil, ArrowDownWideNarrow } from 'lucide-react'
import Modal from '../components/layout/Modal'
import classificationTableService from '../services/classificationTableService'
import { useToast } from '../components/ui/Toast'

const emptyRange = () => ({ label: '', minScore: 0, maxScore: null, order: 0 })

export default function ClassificationTablesPage() {
  const toast = useToast()
  const [tables, setTables] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTable, setEditingTable] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', ranges: [emptyRange()] })

  const load = async () => setTables(await classificationTableService.getAll())
  useEffect(() => { load() }, [])

  const handleNew = () => {
    setEditingTable(null)
    setForm({ name: '', description: '', ranges: [emptyRange()] })
    setModalOpen(true)
  }

  const handleEdit = (table) => {
    setEditingTable(table)
    setForm({
      name: table.name || '',
      description: table.description || '',
      ranges: (table.ranges || []).map(r => ({ label: r.label, minScore: r.minScore, maxScore: r.maxScore, order: r.order }))
    })
    setModalOpen(true)
  }

  const updateRange = (i, field, value) => {
    setForm(f => {
      const ranges = [...f.ranges]
      ranges[i] = { ...ranges[i], [field]: value }
      return { ...f, ranges }
    })
  }

  const addRange = () => {
    setForm(f => ({ ...f, ranges: [...f.ranges, { ...emptyRange(), order: f.ranges.length }] }))
  }

  const removeRange = (i) => {
    setForm(f => ({ ...f, ranges: f.ranges.filter((_, idx) => idx !== i) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      description: form.description,
      ranges: form.ranges.map((r, i) => ({ label: r.label, minScore: Number(r.minScore) || 0, maxScore: r.maxScore === '' || r.maxScore === null || r.maxScore === undefined ? null : Number(r.maxScore), order: i }))
    }
    try {
      if (editingTable) {
        await classificationTableService.update(editingTable.id, payload)
        toast.success('Tabla actualizada correctamente.')
      } else {
        await classificationTableService.create(payload)
        toast.success('Tabla creada correctamente.')
      }
      setModalOpen(false)
      setEditingTable(null)
      load()
    } catch {
      toast.error('No se pudo guardar la tabla de clasificación.')
    }
  }

  const handleDelete = async (table) => {
    if (window.confirm(`¿Eliminar la tabla "${table.name}"? Las pruebas que la usan quedarán sin tabla de clasificación.`)) {
      try {
        await classificationTableService.delete(table.id)
        toast.success('Tabla eliminada correctamente.')
        load()
      } catch {
        toast.error('No se pudo eliminar la tabla.')
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Tablas de Clasificación</h2>
        <button
          onClick={handleNew}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
        >
          <Plus size={18} />
          Nueva Tabla
        </button>
      </div>

      {tables.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Table2 className="mx-auto mb-3" size={48} />
          <p>No hay tablas de clasificación creadas</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tables.map(table => (
            <div key={table.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900 text-lg">{table.name}</h3>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(table)} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => handleDelete(table)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {table.description && <p className="text-sm text-gray-600 mb-3">{table.description}</p>}
              <div className="space-y-1.5 mb-3">
                {(table.ranges || []).map(r => (
                  <div key={r.id} className="flex items-center gap-2 text-sm">
                    <ArrowDownWideNarrow size={14} className="text-gray-400 shrink-0" />
                    <span className="font-medium text-gray-800">{r.label}</span>
                    <span className="text-gray-500">
                      {r.minScore} – {r.maxScore === null ? '∞' : r.maxScore}
                    </span>
                  </div>
                ))}
              </div>
              <span className="text-xs text-gray-400">
                Usada por {table.testCount} {table.testCount === 1 ? 'prueba' : 'pruebas'}
              </span>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditingTable(null) }} title={editingTable ? 'Editar Tabla de Clasificación' : 'Nueva Tabla de Clasificación'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input
              type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">Rangos</label>
              <button type="button" onClick={addRange} className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800">
                <Plus size={14} /> Agregar rango
              </button>
            </div>
            <div className="space-y-2">
              {form.ranges.map((r, i) => (
                <div key={i} className="grid grid-cols-[1fr_70px_70px_auto] gap-2 items-center">
                  <input
                    type="text" value={r.label} onChange={e => updateRange(i, 'label', e.target.value)} required
                    placeholder="Etiqueta (ej. NO TEA)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                  <input
                    type="number" value={r.minScore} onChange={e => updateRange(i, 'minScore', e.target.value)} required
                    placeholder="Min"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                  <input
                    type="number" value={r.maxScore ?? ''} onChange={e => updateRange(i, 'maxScore', e.target.value === '' ? null : e.target.value)}
                    placeholder="Max"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                  <button
                    type="button" onClick={() => removeRange(i)}
                    disabled={form.ranges.length === 1}
                    className="p-2 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">Max vacío = sin límite superior</p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setModalOpen(false); setEditingTable(null) }} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              {editingTable ? 'Actualizar' : 'Crear'} Tabla
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
