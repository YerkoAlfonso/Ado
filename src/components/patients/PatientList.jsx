import { useState } from 'react'
import { Search, Plus, Pencil, Trash2, Users, FileText, ClipboardPenLine } from 'lucide-react'
import { formatDate } from '../../utils/helpers'

export default function PatientList({ patients, resultsByPatient, onSelect, onEdit, onDelete, onNew, onViewResults, onViewAnamnesis }) {
  const [search, setSearch] = useState('')

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.email1 && p.email1.toLowerCase().includes(search.toLowerCase())) ||
    (p.email2 && p.email2.toLowerCase().includes(search.toLowerCase())) ||
    (p.rut && p.rut.includes(search))
  )

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-6">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Buscar paciente..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
        >
          <Plus size={18} />
          Nuevo Paciente
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Users className="mx-auto mb-3" size={48} />
          <p>No se encontraron pacientes</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(patient => {
            const pResults = resultsByPatient[patient.id]
            const completedCount = pResults?.completed || 0
            const pendingCount = pResults?.total ? pResults.total - pResults.completed : 0

            return (
              <div key={patient.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex flex-col cursor-pointer" onClick={() => onSelect?.(patient)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 truncate">{patient.name}</h3>
                    {patient.rut && (
                      <p className="text-sm font-mono text-gray-500">{patient.rut}</p>
                    )}
                    <p className="text-sm text-gray-500 truncate">{patient.email1 || 'Sin email'}</p>
                  </div>
                  <div className="flex gap-1 shrink-0 ml-2">
                    <button onClick={(e) => { e.stopPropagation(); onEdit(patient); }} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50">
                      <Pencil size={16} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(patient); }} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="text-sm text-gray-600 space-y-1 mb-3">
                  {patient.sexo && <p><span className="text-gray-400">Sexo:</span> {patient.sexo}</p>}
                  <p><span className="text-gray-400">Tel:</span> {patient.phone}</p>
                  <p><span className="text-gray-400">Nacimiento:</span> {formatDate(patient.birthDate)}</p>
                  {patient.comunaName && <p><span className="text-gray-400">Comuna:</span> {patient.comunaName}</p>}
                  <p><span className="text-gray-400">Creado:</span> {formatDate(patient.createdAt)}</p>
                </div>

                <div className="mt-auto border-t border-gray-100 pt-3 space-y-2">
                  {completedCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      {completedCount} prueba(s) realizada(s)
                    </span>
                  ) : pendingCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                      {pendingCount} pendiente(s)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-500 border border-gray-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                      Sin evaluaciones
                    </span>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => onViewResults(patient)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      <FileText size={14} />
                      Resultados
                    </button>
                    <button
                      onClick={() => onViewAnamnesis(patient)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                    >
                      <ClipboardPenLine size={14} />
                      Anamnesis
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
