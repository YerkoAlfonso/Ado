import { useState } from 'react'
import { Search, Plus, Pencil, Trash2, UserCog } from 'lucide-react'

export default function UserList({ users, onEdit, onDelete, onNew }) {
  const [search, setSearch] = useState('')

  const filtered = users.filter(u => {
    const fullName = `${u.nombre} ${u.apellidoPaterno} ${u.apellidoMaterno}`.toLowerCase()
    const q = search.toLowerCase()
    return fullName.includes(q) || u.rut?.includes(search) || u.email?.toLowerCase().includes(q) || u.cargo?.toLowerCase().includes(q)
  })

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-6">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text" placeholder="Buscar usuario..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
        >
          <Plus size={18} />
          Nuevo Usuario
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <UserCog className="mx-auto mb-3" size={48} />
          <p>No se encontraron usuarios</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 font-medium">RUT</th>
                  <th className="px-6 py-3 font-medium">Nombre completo</th>
                  <th className="px-6 py-3 font-medium">Cargo</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-mono text-gray-700">{u.rut || '—'}</td>
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {u.nombre} {u.apellidoPaterno} {u.apellidoMaterno}
                    </td>
                    <td className="px-6 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700">
                        {u.cargo}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-600">{u.email}</td>
                    <td className="px-6 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => onEdit(u)} className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50" title="Editar">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => onDelete(u)} className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50" title="Eliminar">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
