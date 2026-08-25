import { useNavigate } from 'react-router-dom'
import { ArrowRight, Activity, ClipboardList, Users, Shield } from 'lucide-react'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/Logo.jpeg" alt="NeuroMosaico" className="h-8 w-8 rounded-lg object-cover" />
          <span className="text-white font-bold text-xl">NeuroMosaico</span>
        </div>
        <button
          onClick={() => navigate('/login')}
          className="text-sm text-gray-300 hover:text-white transition-colors"
        >
          ¿Ya tienes cuenta? <span className="text-indigo-400 font-medium">Inicia sesión</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-5xl w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm mb-6">
              <Shield size={14} />
              Plataforma Clínica
            </div>
            <div className="flex items-center gap-4 justify-center lg:justify-start mb-4">
              <img src="/Logo.jpeg" alt="NeuroMosaico" className="h-16 w-16 rounded-2xl object-cover shadow-lg" />
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
                NeuroMosaico
              </h1>
            </div>
            <p className="text-gray-400 text-lg md:text-xl max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed">
              Plataforma integral para la administración, registro y análisis
              de evaluaciones clínicas y anamnesis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={() => navigate('/login')}
                className="group inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-indigo-600 hover:to-indigo-700 shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-0.5"
              >
                Ingresar al Sistema
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/info')}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 border border-gray-700 text-gray-300 font-medium rounded-xl hover:border-gray-500 hover:text-white transition-colors"
              >
                Más Información
              </button>
            </div>
          </div>

          <div className="hidden lg:flex flex-col gap-4 w-72">
            {[
              { icon: ClipboardList, label: 'Pruebas Estandarizadas', desc: 'y módulos personalizables' },
              { icon: Users, label: 'Gestión de Pacientes', desc: 'Ficha clínica completa' },
              { icon: Activity, label: 'Anamnesis Digital', desc: 'Plantillas personalizables' },
            ].map((item, i) => (
              <div
                key={i}
                className="group flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-indigo-500/30 transition-all duration-200"
              >
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20 transition-colors">
                  <item.icon size={20} />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{item.label}</p>
                  <p className="text-gray-500 text-xs">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="px-6 py-4 text-center text-gray-600 text-xs">
        &copy; {new Date().getFullYear()} NeuroMosaico &mdash; Plataforma de Evaluación Clínica
      </footer>
    </div>
  )
}
