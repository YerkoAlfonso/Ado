import { Users, ClipboardList, FileText, Activity } from 'lucide-react'
import patientService from '../services/patientService'
import testService from '../services/testService'
import resultService from '../services/resultService'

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
  const patients = patientService.getAll()
  const tests = testService.getAllTests()
  const results = resultService.getAll()
  const completed = results.filter(r => r.status === 'complete')

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label="Pacientes" value={patients.length} color="bg-blue-500" />
        <StatCard icon={ClipboardList} label="Pruebas" value={tests.length} color="bg-indigo-500" />
        <StatCard icon={FileText} label="Resultados" value={results.length} color="bg-green-500" />
        <StatCard icon={Activity} label="Completadas" value={completed.length} color="bg-amber-500" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Resultados recientes</h3>
        {completed.length === 0 ? (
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
                {completed.slice(-5).reverse().map(r => {
                  const p = patients.find(pat => pat.id === r.patientId)
                  const t = tests.find(te => te.id === r.testId)
                  return (
                    <tr key={r.id} className="border-b border-gray-100">
                      <td className="py-3 text-gray-900">{p?.name || '—'}</td>
                      <td className="py-3 text-gray-600">{t?.name || '—'}</td>
                      <td className="py-3 text-gray-600">{r.date}</td>
                      <td className="py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Completada
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
