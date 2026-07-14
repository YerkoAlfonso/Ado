import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import PatientsPage from './pages/PatientsPage'
import TestsPage from './pages/TestsPage'
import TestBuilderPage from './pages/TestBuilderPage'
import TakeTestPage from './pages/TakeTestPage'
import ResultsPage from './pages/ResultsPage'
import ResultDetailPage from './pages/ResultDetailPage'
import AnamnesisPage from './pages/AnamnesisPage'
import AnamnesisDetailPage from './pages/AnamnesisDetailPage'
import AnamnesisTemplatesPage from './pages/AnamnesisTemplatesPage'
import AnamnesisTemplateBuilderPage from './pages/AnamnesisTemplateBuilderPage'
import AnamnesisQuestionsPage from './pages/AnamnesisQuestionsPage'
import TestQuestionsPage from './pages/TestQuestionsPage'
import UsersPage from './pages/UsersPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/patients" element={<ProtectedRoute><Layout><PatientsPage /></Layout></ProtectedRoute>} />
      <Route path="/tests" element={<ProtectedRoute><Layout><TestsPage /></Layout></ProtectedRoute>} />
      <Route path="/tests/questions" element={<ProtectedRoute><Layout><TestQuestionsPage /></Layout></ProtectedRoute>} />
      <Route path="/tests/:id" element={<ProtectedRoute><Layout><TestBuilderPage /></Layout></ProtectedRoute>} />
      <Route path="/take-test" element={<ProtectedRoute><Layout><TakeTestPage /></Layout></ProtectedRoute>} />
      <Route path="/results" element={<ProtectedRoute><Layout><ResultsPage /></Layout></ProtectedRoute>} />
      <Route path="/results/:id" element={<ProtectedRoute><Layout><ResultDetailPage /></Layout></ProtectedRoute>} />
      <Route path="/anamnesis" element={<ProtectedRoute><Layout><AnamnesisPage /></Layout></ProtectedRoute>} />
      <Route path="/anamnesis/templates" element={<ProtectedRoute><Layout><AnamnesisTemplatesPage /></Layout></ProtectedRoute>} />
      <Route path="/anamnesis/templates/:id" element={<ProtectedRoute><Layout><AnamnesisTemplateBuilderPage /></Layout></ProtectedRoute>} />
      <Route path="/anamnesis/questions" element={<ProtectedRoute><Layout><AnamnesisQuestionsPage /></Layout></ProtectedRoute>} />
      <Route path="/anamnesis/:patientId" element={<ProtectedRoute><Layout><AnamnesisDetailPage /></Layout></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute><Layout><UsersPage /></Layout></ProtectedRoute>} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
