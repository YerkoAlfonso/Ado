import { Menu, X, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Header({ sidebarOpen, onToggleSidebar }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 h-16 flex items-center px-4 lg:pl-72">
      <button
        onClick={onToggleSidebar}
        className="lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100 mr-3"
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      <h1 className="text-xl font-bold text-gray-800 flex-1">NeuroMosaico Sistema de Diagnóstico</h1>
      {user && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 hidden sm:block">
            {user.nombre} {user.apellidoPaterno}
          </span>
          <button
            onClick={handleLogout}
            className="p-2 rounded-md text-gray-500 hover:bg-gray-100"
            title="Cerrar sesión"
          >
            <LogOut size={20} />
          </button>
        </div>
      )}
    </header>
  )
}
