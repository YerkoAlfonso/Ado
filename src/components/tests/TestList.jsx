import { Plus, ClipboardList, ArrowRight, Trash2, Pencil } from 'lucide-react'
import { formatDate } from '../../utils/helpers'

export default function TestList({ tests, onSelect, onNew, onDelete, onEdit }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Pruebas disponibles</h2>
        <button
          onClick={onNew}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
        >
          <Plus size={18} />
          Nueva Prueba
        </button>
      </div>

      {tests.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <ClipboardList className="mx-auto mb-3" size={48} />
          <p>No hay pruebas creadas</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tests.map(test => (
            <div key={test.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900 text-lg">{test.name}</h3>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => onEdit(test)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => onDelete(test)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{test.description}</p>
              {test.classificationTableName && (
                <span className="inline-block px-2 py-0.5 mb-3 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
                  {test.classificationTableName}
                </span>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Creado: {formatDate(test.createdAt)}</span>
                <button
                  onClick={() => onSelect(test)}
                  className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Editar <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
