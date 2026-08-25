import { useState } from 'react'
import { X, Plus, Upload } from 'lucide-react'

const MAX_FIRMAS = 4

export default function SignatureManager({ firmas = [], onSave, onClose }) {
  const [items, setItems] = useState(() => {
    if (firmas.length > 0) return firmas.map((f, i) => ({ ...f, _key: f.id || `new-${i}` }))
    return [{ _key: 'new-0', nombre: '', cargo: '', textoExtra: '', imagenBase64: '', orden: 0 }]
  })

  const update = (key, field, value) => {
    setItems(prev => prev.map(f => f._key === key ? { ...f, [field]: value } : f))
  }

  const add = () => {
    if (items.length >= MAX_FIRMAS) return
    setItems(prev => [...prev, { _key: `new-${Date.now()}`, nombre: '', cargo: '', textoExtra: '', imagenBase64: '', orden: prev.length }])
  }

  const remove = (key) => {
    setItems(prev => prev.filter(f => f._key !== key))
  }

  const handleImage = (key, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => update(key, 'imagenBase64', e.target.result)
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    const data = items.map(({ _key, ...rest }) => rest)
    onSave(data)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Administrar Firmas</h3>
          <button onClick={onClose} className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-4 space-y-6">
          {items.map((f, i) => (
            <div key={f._key} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-700">Firma {i + 1}</span>
                {items.length > 1 && (
                  <button onClick={() => remove(f._key)} className="text-xs text-red-500 hover:text-red-700">
                    Eliminar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={f.nombre}
                    onChange={e => update(f._key, 'nombre', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="Nombre del firmante"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Cargo</label>
                  <input
                    type="text"
                    value={f.cargo || ''}
                    onChange={e => update(f._key, 'cargo', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="Ej: Psicólogo(a)"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Texto adicional</label>
                  <input
                    type="text"
                    value={f.textoExtra || ''}
                    onChange={e => update(f._key, 'textoExtra', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="Ej: Registro Nº 12345"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Imagen de firma</label>
                  {f.imagenBase64 ? (
                    <div className="flex items-center gap-3">
                      <img src={f.imagenBase64} alt="Firma" className="h-12 object-contain border border-gray-200 rounded" />
                      <button onClick={() => update(f._key, 'imagenBase64', '')} className="text-xs text-red-500 hover:text-red-700">
                        Quitar
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-indigo-400 transition-colors">
                      <Upload size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-500">Seleccionar imagen</span>
                      <input type="file" accept="image/*" className="hidden" onChange={e => handleImage(f._key, e.target.files?.[0])} />
                    </label>
                  )}
                </div>
              </div>
            </div>
          ))}

          {items.length < MAX_FIRMAS && (
            <button onClick={add} className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium">
              <Plus size={16} /> Agregar firma
            </button>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
            Cancelar
          </button>
          <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
