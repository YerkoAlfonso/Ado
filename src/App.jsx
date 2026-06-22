import { BrowserRouter, Routes, Route } from 'react-router-dom'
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
import UsersPage from './pages/UsersPage'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/tests" element={<TestsPage />} />
          <Route path="/tests/:id" element={<TestBuilderPage />} />
          <Route path="/take-test" element={<TakeTestPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/results/:id" element={<ResultDetailPage />} />
          <Route path="/anamnesis" element={<AnamnesisPage />} />
          <Route path="/anamnesis/:patientId" element={<AnamnesisDetailPage />} />
          <Route path="/users" element={<UsersPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
