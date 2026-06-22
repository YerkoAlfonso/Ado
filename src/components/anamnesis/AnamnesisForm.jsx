const sections = [
  { key: 'motivoConsulta', label: 'Motivo de consulta', rows: 3 },
  { key: 'enfermedadActual', label: 'Enfermedad actual', rows: 3 },
  { key: 'antecedentesPrenatales', label: 'Antecedentes prenatales (embarazo)', rows: 3 },
  { key: 'antecedentesPerinatales', label: 'Antecedentes perinatales (parto)', rows: 3 },
  { key: 'antecedentesPostnatales', label: 'Antecedentes postnatales', rows: 3 },
  { key: 'desarrolloPsicomotor', label: 'Desarrollo psicomotor', rows: 3 },
  { key: 'desarrolloLenguaje', label: 'Desarrollo del lenguaje', rows: 3 },
  { key: 'antecedentesMedicos', label: 'Antecedentes médicos', rows: 3 },
  { key: 'antecedentesFamiliares', label: 'Antecedentes familiares', rows: 3 },
  { key: 'antecedentesEducacionales', label: 'Antecedentes educacionales', rows: 3 },
  { key: 'dinamicaFamiliar', label: 'Dinámica familiar', rows: 3 },
  { key: 'observaciones', label: 'Observaciones del evaluador', rows: 4 }
]

export default function AnamnesisForm({ data, onChange, onSave, onBack, patientName, saving }) {
  const handleChange = (key) => (e) => {
    onChange({ ...data, [key]: e.target.value })
  }

  return (
    <div>
      <button onClick={onBack} className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1">
        ← Volver
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900">Anamnesis</h2>
        <p className="text-sm text-gray-500 mt-1">{patientName}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
        {sections.map(({ key, label, rows }) => (
          <div key={key} className={`bg-white rounded-xl border border-gray-200 p-5 ${key === 'observaciones' ? 'lg:col-span-2' : ''}`}>
            <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
            <textarea
              rows={rows}
              value={data[key] || ''}
              onChange={handleChange(key)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-y"
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3">
        <button onClick={onBack} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancelar
        </button>
        <button
          onClick={onSave}
          disabled={saving}
          className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Guardando...' : 'Guardar Anamnesis'}
        </button>
      </div>
    </div>
  )
}
