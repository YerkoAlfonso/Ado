import { useState, useEffect } from 'react'
import { formatRut, validateRut } from '../../utils/helpers'

const emptyForm = { name: '', rut: '', email: '', phone: '', birthDate: '', notes: '' }

export default function PatientForm({ patient, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm)
  const [rutError, setRutError] = useState('')
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (patient) {
      setForm({
        name: patient.name || '',
        rut: patient.rut || '',
        email: patient.email || '',
        phone: patient.phone || '',
        birthDate: patient.birthDate || '',
        notes: patient.notes || ''
      })
    } else {
      setForm(emptyForm)
    }
    setRutError('')
    setTouched(false)
  }, [patient])

  const handleSubmit = e => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    if (form.rut && !validateRut(form.rut)) {
      setRutError('RUT inválido, verifica el dígito verificador')
      return
    }
    onSubmit(form)
  }

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }))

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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
        <input
          type="text" value={form.name} onChange={set('name')} required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">RUT</label>
        <input
          type="text" value={form.rut} onChange={handleRutChange} onBlur={handleRutBlur}
          placeholder="12.345.678-9"
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none ${
            rutError ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-indigo-500'
          }`}
        />
        {rutError && <p className="text-xs text-red-500 mt-1">{rutError}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
        <input
          type="email" value={form.email} onChange={set('email')} required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
        <input
          type="text" value={form.phone} onChange={set('phone')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de nacimiento</label>
        <input
          type="date" value={form.birthDate} onChange={set('birthDate')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
        <textarea
          rows={3} value={form.notes} onChange={set('notes')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancelar
        </button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
          {patient ? 'Actualizar' : 'Crear'} Paciente
        </button>
      </div>
    </form>
  )
}
