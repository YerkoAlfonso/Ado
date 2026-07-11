import { useState, useEffect } from 'react'
import { formatRut, validateRut } from '../../utils/helpers'

const cargos = [
  'Administrador',
  'Psicólogo',
  'Evaluador',
  'Terapeuta',
  'Médico',
  'Asistente',
  'Otro'
]

const emptyForm = { rut: '', nombre: '', apellidoPaterno: '', apellidoMaterno: '', cargo: '', email: '', password: '' }

export default function UserForm({ user, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm)
  const [rutError, setRutError] = useState('')
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        rut: user.rut || '',
        nombre: user.nombre || '',
        apellidoPaterno: user.apellidoPaterno || '',
        apellidoMaterno: user.apellidoMaterno || '',
        cargo: user.cargo || '',
        email: user.email || '',
        password: ''
      })
    } else {
      setForm(emptyForm)
    }
    setRutError('')
    setTouched(false)
  }, [user])

  const handleSubmit = e => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.apellidoPaterno.trim() || !form.email.trim()) return
    if (form.rut && !validateRut(form.rut)) {
      setRutError('RUT inválido, verifica el dígito verificador')
      return
    }
    onSubmit(form)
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

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }))

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Cargo *</label>
          <select
            value={form.cargo} onChange={set('cargo')} required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
          >
            <option value="">— Seleccionar —</option>
            {cargos.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
          <input
            type="text" value={form.nombre} onChange={set('nombre')} required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ap. Paterno *</label>
          <input
            type="text" value={form.apellidoPaterno} onChange={set('apellidoPaterno')} required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ap. Materno</label>
          <input
            type="text" value={form.apellidoMaterno} onChange={set('apellidoMaterno')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Correo electrónico *</label>
        <input
          type="email" value={form.email} onChange={set('email')} required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Contraseña {user ? '(dejar vacío para mantener)' : '*'}
        </label>
        <input
          type="password" value={form.password} onChange={set('password')}
          required={!user} minLength={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
          Cancelar
        </button>
        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
          {user ? 'Actualizar' : 'Crear'} Usuario
        </button>
      </div>
    </form>
  )
}
