import storage from './storage'
import { generateId } from '../utils/helpers'

const KEY = 'anamnesis'

const emptyAnamnesis = {
  motivoConsulta: '',
  enfermedadActual: '',
  antecedentesPrenatales: '',
  antecedentesPerinatales: '',
  antecedentesPostnatales: '',
  desarrolloPsicomotor: '',
  desarrolloLenguaje: '',
  antecedentesMedicos: '',
  antecedentesFamiliares: '',
  antecedentesEducacionales: '',
  dinamicaFamiliar: '',
  observaciones: ''
}

const anamnesisService = {
  getAll() {
    return storage.get(KEY) || []
  },

  getByPatient(patientId) {
    const records = this.getAll()
    return records.find(r => r.patientId === patientId) || null
  },

  create(patientId, data) {
    const records = this.getAll()
    const record = {
      ...emptyAnamnesis,
      patientId,
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    }
    records.push(record)
    storage.set(KEY, records)
    return record
  },

  update(id, data) {
    const records = this.getAll()
    const index = records.findIndex(r => r.id === id)
    if (index === -1) return null
    records[index] = {
      ...records[index],
      ...data,
      updatedAt: new Date().toISOString().split('T')[0]
    }
    storage.set(KEY, records)
    return records[index]
  },

  delete(id) {
    const records = this.getAll()
    storage.set(KEY, records.filter(r => r.id !== id))
  }
}

export { emptyAnamnesis }
export default anamnesisService
