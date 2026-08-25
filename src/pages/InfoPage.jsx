import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Activity, ClipboardList, Users, Brain, Mail, MapPin, MessageCircle } from 'lucide-react'

export default function InfoPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
      <header className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/Logo.jpeg" alt="NeuroMosaico" className="h-8 w-8 rounded-lg object-cover" />
          <span className="text-white font-bold text-xl">NeuroMosaico</span>
        </div>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          Volver al inicio
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <img src="/Logo.jpeg" alt="NeuroMosaico" className="w-20 h-20 rounded-2xl object-cover shadow-lg mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">NeuroMosaico</h1>
          <p className="text-gray-400 text-lg">Plataforma de evaluación clínica para profesionales</p>
        </div>

        <div className="space-y-8">
          <section className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8">
            <h2 className="text-lg font-semibold text-white mb-4">¿Qué ofrece NeuroMosaico?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 w-fit mb-3">
                  <Brain size={20} />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">Evaluaciones estandarizadas con scoring automático</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Aplica protocolos clínicos validados como ADOS-2 con registro de respuestas en tiempo real. El sistema
                  calcula las puntuaciones automáticamente, minimizando errores y optimizando el proceso de evaluación.
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 w-fit mb-3">
                  <Users size={20} />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">Gestión clínica integral del paciente</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Registra anamnesis, antecedentes personales y familiares, y mantiene un historial completo de cada
                  evaluación. La información del paciente se autollenado en formularios, reduciendo carga administrativa.
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 w-fit mb-3">
                  <ClipboardList size={20} />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">Informes clínicos detallados</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Genera informes con clasificaciones, análisis por módulo, observaciones y recomendaciones profesionales.
                  Disponibles en formato PDF para entrega a familias o derivación a otros profesionales.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8">
            <h2 className="text-lg font-semibold text-white mb-4">Contacto</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a
                href="https://www.instagram.com/neuro.mosaico?igsi=MjZvbnV6cGpnZjdh"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group"
              >
                <div className="p-2 rounded-lg bg-pink-500/10 text-pink-400 group-hover:bg-pink-500/20 transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Instagram</p>
                  <p className="text-sm text-white">@neuro.mosaico</p>
                </div>
              </a>

              <a
                href="https://wa.me/56935771854"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group"
              >
                <div className="p-2 rounded-lg bg-green-500/10 text-green-400 group-hover:bg-green-500/20 transition-colors">
                  <MessageCircle size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">WhatsApp</p>
                  <p className="text-sm text-white">+56 9 3577 1854</p>
                </div>
              </a>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Correo</p>
                  <p className="text-sm text-white">administracion@neuromosaico.cl</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Dirección</p>
                  <p className="text-sm text-white">Av. Vicuña Mackenna Poniente 6843, La Florida, RM</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="px-6 py-6 text-center text-gray-600 text-xs">
        &copy; {new Date().getFullYear()} NeuroMosaico &mdash; Plataforma de Evaluación Clínica
      </footer>
    </div>
  )
}
