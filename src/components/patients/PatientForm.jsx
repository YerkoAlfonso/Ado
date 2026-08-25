import { useState, useEffect } from 'react'
import { formatRut, validateRut } from '../../utils/helpers'
import regionService from '../../services/regionService'

const sexoOptions = ['Masculino', 'Femenino', 'Otro']
const parentescoOptions = ['Madre', 'Padre', 'Tutor(a) Legal', 'Abuelo(a)', 'Hermano(a)', 'Otro']

const emptyForm = {
  name: '', rut: '', email1: '', email2: '', phone: '', birthDate: '', notes: '',
  sexo: '', regionId: '', comunaId: '', requiereApoderado: false,
  apoderadoNombre: '', apoderadoRut: '', apoderadoTelefono: '', apoderadoEmail: '', apoderadoParentesco: ''
}

export default function PatientForm({ patient, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm)
  const [rutError, setRutError] = useState('')
  const [touched, setTouched] = useState(false)
  const [regions, setRegions] = useState([])
  const [comunas, setComunas] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    regionService.getAll().then(setRegions).catch(() => {})
  }, [])

  useEffect(() => {
    if (patient) {
      setForm({
        name: patient.name || '',
        rut: patient.rut || '',
        email1: patient.email1 || '',
        email2: patient.email2 || '',
        phone: patient.phone || '',
        birthDate: patient.birthDate ? patient.birthDate.substring(0, 10) : '',
        notes: patient.notes || '',
        sexo: patient.sexo || '',
        regionId: patient.regionId || '',
        comunaId: patient.comunaId || '',
        requiereApoderado: patient.requiereApoderado || false,
        apoderadoNombre: patient.apoderadoNombre || '',
        apoderadoRut: patient.apoderadoRut || '',
        apoderadoTelefono: patient.apoderadoTelefono || '',
        apoderadoEmail: patient.apoderadoEmail || '',
        apoderadoParentesco: patient.apoderadoParentesco || ''
      })
      if (patient.regionId) loadComunas(patient.regionId)
    } else {
      setForm(emptyForm)
    }
    setRutError('')
    setTouched(false)
  }, [patient])

  const loadComunas = async (regionId) => {
    if (!regionId) { setComunas([]); return }
    setLoading(true)
    try {
      const data = await regionService.getComunas(regionId)
      setComunas(data)
    } catch { setComunas([]) }
    setLoading(false)
  }

  const handleRegionChange = e => {
    const regionId = e.target.value
    setForm(f => ({ ...f, regionId, comunaId: '' }))
    loadComunas(regionId)
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (!form.name.trim()) return
    if (form.rut && !validateRut(form.rut)) {
      setRutError('RUT inválido, verifica el dígito verificador')
      return
    }
    const payload = {
      ...form,
      regionId: form.regionId || null,
      comunaId: form.comunaId || null,
      sexo: form.sexo || null,
      apoderadoNombre: form.requiereApoderado ? (form.apoderadoNombre || null) : null,
      apoderadoRut: form.requiereApoderado ? (form.apoderadoRut || null) : null,
      apoderadoTelefono: form.requiereApoderado ? (form.apoderadoTelefono || null) : null,
      apoderadoEmail: form.requiereApoderado ? (form.apoderadoEmail || null) : null,
      apoderadoParentesco: form.requiereApoderado ? (form.apoderadoParentesco || null) : null
    }
    onSubmit(payload)
  }

  const set = field => e => {
    const value = field === 'requiereApoderado' ? e.target.checked : e.target.value
    setForm(f => ({ ...f, [field]: value }))
  }

  const handleRutChange = e => {
    const formatted = formatRut(e.target.value)
    setForm(f => ({ ...f, rut: formatted }))
    if (touched && formatted && !validateRut(formatted)) {
      setRutError('RUT inválido')
    } else {
      setRutError('')
    }
  }

  const handleRutBlur = () => {
    setTouched(true)
    if (form.rut && !validateRut(form.rut)) {
      setRutError('RUT inválido, verifica el dígito verificador')
    } else {
      setRutError('')
    }
  }

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
  const selectClass = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
          <input type="text" value={form.name} onChange={set('name')} required className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">RUT</label>
          <input type="text" value={form.rut} onChange={handleRutChange} onBlur={handleRutBlur}
            placeholder="12.345.678-9"
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none ${
              rutError ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-indigo-500'
            }`}
          />
          {rutError && <p className="text-xs text-red-500 mt-1">{rutError}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sexo</label>
          <select value={form.sexo} onChange={set('sexo')} className={selectClass}>
            <option value="">Seleccionar...</option>
            {sexoOptions.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email principal</label>
          <input type="email" value={form.email1} onChange={set('email1')} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email secundario</label>
          <input type="email" value={form.email2} onChange={set('email2')} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
          <input type="text" value={form.phone} onChange={set('phone')} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de nacimiento</label>
          <input type="date" value={form.birthDate} onChange={set('birthDate')} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Región</label>
          <select value={form.regionId} onChange={handleRegionChange} className={selectClass}>
            <option value="">Seleccionar...</option>
            {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Comuna</label>
          <select value={form.comunaId} onChange={set('comunaId')} disabled={!form.regionId || loading} className={selectClass}>
            <option value="">{loading ? 'Cargando...' : 'Seleccionar...'}</option>
            {comunas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
        <textarea rows={3} value={form.notes} onChange={set('notes')} className={inputClass} />
      </div>

      <div className="border-t pt-4">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
          <input type="checkbox" checked={form.requiereApoderado} onChange={set('requiereApoderado')}
            className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
          Requiere apoderado
        </label>

        {form.requiereApoderado && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del apoderado</label>
              <input type="text" value={form.apoderadoNombre} onChange={set('apoderadoNombre')} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">RUT del apoderado</label>
              <input type="text" value={form.apoderadoRut} onChange={set('apoderadoRut')} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono del apoderado</label>
              <input type="text" value={form.apoderadoTelefono} onChange={set('apoderadoTelefono')} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email del apoderado</label>
              <input type="email" value={form.apoderadoEmail} onChange={set('apoderadoEmail')} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parentesco</label>
              <select value={form.apoderadoParentesco} onChange={set('apoderadoParentesco')} className={selectClass}>
                <option value="">Seleccionar...</option>
                {parentescoOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancelar
        </button>
        <button type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
          {patient ? 'Actualizar' : 'Crear'} Paciente
        </button>
      </div>
    </form>
  )
}
