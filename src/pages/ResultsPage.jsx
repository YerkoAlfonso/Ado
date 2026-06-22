import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FileText, Search, Eye, Trash2 } from 'lucide-react'
import resultService from '../services/resultService'
import patientService from '../services/patientService'
import testService from '../services/testService'
import { formatDate } from '../utils/helpers'

export default function ResultsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [results, setResults] = useState(resultService.getAll())
  const [search, setSearch] = useState('')
  const patients = patientService.getAll()
  const tests = testService.getAllTests()

  const patientIdFilter = searchParams.get('patientId')

  useEffect(() => {
    if (patientIdFilter) {
      const patient = patients.find(p => p.id === patientIdFilter)
      if (patient) {
        setSearch(patient.name)
      }
    }
  }, [patientIdFilter])

  const getPatientName = (id) => patients.find(p => p.id === id)?.name || '—'
  const getTestName = (id) => tests.find(t => t.id === id)?.name || '—'

  let filtered = results.filter(r => {
    const pName = getPatientName(r.patientId).toLowerCase()
    const tName = getTestName(r.testId).toLowerCase()
    const q = search.toLowerCase()
    return pName.includes(q) || tName.includes(q)
  })

  if (patientIdFilter) {
    filtered = filtered.filter(r => r.patientId === patientIdFilter)
  }

  const handleDelete = (result) => {
    if (window.confirm('¿Eliminar este resultado?')) {
      resultService.delete(result.id)
      setResults(resultService.getAll())
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Resultados</h2>

      <div className="relative w-full sm:w-72 mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text" placeholder="Buscar por paciente o prueba..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <FileText className="mx-auto mb-3" size={48} />
          <p>No se encontraron resultados</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 font-medium">Paciente</th>
                  <th className="px-6 py-3 font-medium">Prueba</th>
                  <th className="px-6 py-3 font-medium">Fecha</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.sort((a, b) => b.date.localeCompare(a.date)).map(r => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-900">{getPatientName(r.patientId)}</td>
                    <td className="px-6 py-3 text-gray-600">{getTestName(r.testId)}</td>
                    <td className="px-6 py-3 text-gray-600">{formatDate(r.date)}</td>
                    <td className="px-6 py-3">
                      {r.status === 'complete' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Completada
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Pendiente
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => navigate(`/results/${r.id}`)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                          title="Ver resultado"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(r)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50"
                          title="Eliminar"
                        >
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
