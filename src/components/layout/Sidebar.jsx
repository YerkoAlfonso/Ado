import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, ClipboardList, ClipboardPlus, FileText, ClipboardPenLine, UserCog, Settings, ChevronDown, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Resumen general del sistema' },
  { to: '/patients', label: 'Pacientes', icon: Users, desc: 'Gestionar fichas de pacientes' },
  { to: '/take-test', label: 'Tomar Prueba', icon: ClipboardPlus, desc: 'Aplicar evaluación ADOS-2' },
  { to: '/take-anamnesis', label: 'Tomar Anamnesis', icon: ClipboardPenLine, desc: 'Aplicar entrevista clínica' },
  { to: '/results', label: 'Resultados', icon: FileText, desc: 'Ver informes y resultados' },
  { to: '/anamnesis', label: 'Anamnesis', icon: ClipboardPenLine, desc: 'Historial de anamnesis' },
  {
    label: 'Config. Pruebas',
    icon: Settings,
    adminOnly: true,
    desc: 'Administrar evaluaciones ADOS-2',
    children: [
      { to: '/tests', label: 'Pruebas', desc: 'Crear y editar pruebas' },
      { to: '/classification-tables', label: 'Tablas de Clasificación', desc: 'Rangos diagnósticos' },
      { to: '/tests/questions', label: 'Preguntas Pruebas', desc: 'Banco de preguntas' }
    ]
  },
  {
    label: 'Config. Anamnesis',
    icon: Settings,
    adminOnly: true,
    desc: 'Administrar entrevistas clínicas',
    children: [
      { to: '/anamnesis/templates', label: 'Plantilla Anamnesis', desc: 'Diseñar estructura de entrevista' },
      { to: '/anamnesis/questions', label: 'Preguntas Anamnesis', desc: 'Banco de preguntas clínicas' }
    ]
  },
  { to: '/users', label: 'Usuarios', icon: UserCog, desc: 'Gestionar usuarios del sistema', adminOnly: true },
]

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth()
  const isAdmin = user?.cargo === 'Administrador'
  const [expanded, setExpanded] = useState(() => new Set(['Config. Pruebas', 'Config. Anamnesis']))

  const toggle = (label) => {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(label)) next.delete(label); else next.add(label)
      return next
    })
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200
          transform transition-transform duration-200 ease-in-out
          lg:translate-x-0 lg:z-20
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-indigo-600">ADOS</h2>
        </div>
        <nav className="mt-4 px-3 space-y-1">
          {links.filter(link => !link.adminOnly || isAdmin).map(link => {
            if (link.children) {
              const isOpen = expanded.has(link.label)
              return (
                <div key={link.label}>
                  <button
                    onClick={() => toggle(link.label)}
                    className="group relative flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <link.icon size={20} />
                      {link.label}
                    </div>
                    {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    {link.desc && (
                      <span className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-gray-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50">
                        {link.desc}
                      </span>
                    )}
                  </button>
                  {isOpen && (
                    <div className="ml-8 mt-1 space-y-1">
                      {link.children.map(child => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          end
                          onClick={onClose}
                          className={({ isActive }) =>
                            `group relative flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                            }`
                          }
                        >
                          {child.label}
                          {child.desc && (
                            <span className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-gray-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50">
                              {child.desc}
                            </span>
                          )}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <link.icon size={20} />
                {link.label}
                {link.desc && (
                  <span className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-gray-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50">
                    {link.desc}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
