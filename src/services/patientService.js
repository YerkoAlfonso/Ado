import storage from './storage'
import { generateId } from '../utils/helpers'

const KEY = 'patients'

const patientService = {
  getAll() {
    return storage.get(KEY) || []
  },

  getById(id) {
    const patients = this.getAll()
    return patients.find(p => p.id === id) || null
  },

  create(data) {
    const patients = this.getAll()
    const patient = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString().split('T')[0]
    }
    patients.push(patient)
    storage.set(KEY, patients)
    return patient
  },

  update(id, data) {
    const patients = this.getAll()
    const index = patients.findIndex(p => p.id === id)
    if (index === -1) return null
    patients[index] = { ...patients[index], ...data }
    storage.set(KEY, patients)
    return patients[index]
  },

  delete(id) {
    const patients = this.getAll()
    const filtered = patients.filter(p => p.id !== id)
    storage.set(KEY, filtered)
  }
}

export default patientService
