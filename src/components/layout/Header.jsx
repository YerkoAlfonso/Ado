import { Menu, X } from 'lucide-react'

export default function Header({ sidebarOpen, onToggleSidebar }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 h-16 flex items-center px-4 lg:pl-72">
      <button
        onClick={onToggleSidebar}
        className="lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100 mr-3"
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      <h1 className="text-xl font-bold text-gray-800">ADOS - Sistema de Diagnóstico</h1>
    </header>
  )
}
