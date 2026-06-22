import storage from './storage'
import { initialTests, initialModules, initialQuestions, initialPatients } from '../data/mockData'

const initialUsers = [
  {
    id: 'usr-1',
    rut: '11.111.111-1',
    nombre: 'Yerko',
    apellidoPaterno: 'Alfonso',
    apellidoMaterno: 'Muñoz',
    cargo: 'Administrador',
    email: 'yerko@example.com',
    createdAt: '2025-01-01'
  },
  {
    id: 'usr-2',
    rut: '22.222.222-2',
    nombre: 'María',
    apellidoPaterno: 'González',
    apellidoMaterno: 'López',
    cargo: 'Psicólogo',
    email: 'maria@example.com',
    createdAt: '2025-01-15'
  }
]

export function initMockData() {
  if (!storage.get('_initialized')) {
    storage.set('tests', initialTests)
    storage.set('modules', initialModules)
    storage.set('questions', initialQuestions)
    storage.set('patients', initialPatients)
    storage.set('results', [])
    storage.set('answers', [])
    storage.set('users', initialUsers)
    storage.set('_initialized', true)
  }
}
