import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ClipboardPenLine, Users, FileText } from 'lucide-react'
import patientService from '../services/patientService'
import anamnesisService from '../services/anamnesisService'

export default function AnamnesisPage() {
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [recordsByPatient, setRecordsByPatient] = useState({})
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.all([patientService.getAll(), anamnesisService.getAllRecords()])
      .then(([p, records]) => {
        setPatients(p)
        const map = {}
        records.forEach(r => { map[r.patientId] = r })
        setRecordsByPatient(map)
      })
  }, [])

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.rut && p.rut.includes(search))
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Anamnesis</h2>
        <button
          onClick={() => navigate('/anamnesis/templates')}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"
        >
          <FileText size={16} />
          Plantillas
        </button>
      </div>

      <div className="relative w-full sm:w-72 mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text" placeholder="Buscar paciente por nombre o RUT..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">
          <Users className="mx-auto mb-3" size={48} />
          <p>No se encontraron pacientes</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(patient => {
            const record = recordsByPatient[patient.id]
            return (
              <div key={patient.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-900">{patient.name}</h3>
                  {patient.rut && <p className="text-sm font-mono text-gray-500">{patient.rut}</p>}
                </div>
                <div className="mb-3">
                  {record ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Anamnesis registrada
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-500 border border-gray-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                      Sin anamnesis
                    </span>
                  )}
                </div>
                <button
                  onClick={() => navigate(`/anamnesis/${patient.id}`)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                >
                  <ClipboardPenLine size={16} />
                  {record ? 'Ver anamnesis' : 'Crear anamnesis'}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
