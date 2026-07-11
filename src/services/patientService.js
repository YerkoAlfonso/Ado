import { api } from './api'

const patientService = {
  getAll() {
    return api.get('/patients')
  },

  getById(id) {
    return api.get(`/patients/${id}`)
  },

  create(data) {
    return api.post('/patients', data)
  },

  update(id, data) {
    return api.put(`/patients/${id}`, data)
  },

  delete(id) {
    return api.delete(`/patients/${id}`)
  }
}

export default patientService
