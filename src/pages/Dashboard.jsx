import { useState, useEffect } from 'react'
import { Users, ClipboardList, FileText, Activity } from 'lucide-react'
import { api } from '../services/api'
import { formatDate } from '../utils/helpers'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    api.get('/dashboard').then(setDashboard)
  }, [])

  if (!dashboard) return <div className="text-center py-8 text-gray-500">Cargando...</div>

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label="Pacientes" value={dashboard.patientCount} color="bg-blue-500" />
        <StatCard icon={ClipboardList} label="Pruebas" value={dashboard.testCount} color="bg-indigo-500" />
        <StatCard icon={FileText} label="Resultados" value={dashboard.resultCount} color="bg-green-500" />
        <StatCard icon={Activity} label="Pendientes" value={dashboard.pendingCount} color="bg-amber-500" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Resultados recientes</h3>
        {dashboard.recentResults.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">Aún no hay evaluaciones completadas</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-200">
                  <th className="pb-3 font-medium">Paciente</th>
                  <th className="pb-3 font-medium">Prueba</th>
                  <th className="pb-3 font-medium">Fecha</th>
                  <th className="pb-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentResults.map(r => (
                  <tr key={r.id} className="border-b border-gray-100">
                    <td className="py-3 text-gray-900">{r.patientName}</td>
                    <td className="py-3 text-gray-600">{r.testName}</td>
                    <td className="py-3 text-gray-600">{formatDate(r.date)}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        r.status === 'complete' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {r.status === 'complete' ? 'Completada' : 'Pendiente'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
