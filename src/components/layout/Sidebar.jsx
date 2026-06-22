import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, ClipboardList, ClipboardPlus, FileText, ClipboardPenLine, UserCog } from 'lucide-react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patients', label: 'Pacientes', icon: Users },
  { to: '/tests', label: 'Pruebas', icon: ClipboardList },
  { to: '/take-test', label: 'Tomar Prueba', icon: ClipboardPlus },
  { to: '/results', label: 'Resultados', icon: FileText },
  { to: '/anamnesis', label: 'Anamnesis', icon: ClipboardPenLine },
  { to: '/users', label: 'Usuarios', icon: UserCog },
]

export default function Sidebar({ open, onClose }) {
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
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <link.icon size={20} />
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}
