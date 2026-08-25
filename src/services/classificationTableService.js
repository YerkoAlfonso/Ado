import { api } from './api'

const classificationTableService = {
  getAll() {
    return api.get('/classification-tables')
  },

  getById(id) {
    return api.get(`/classification-tables/${id}`)
  },

  create(data) {
    return api.post('/classification-tables', data)
  },

  update(id, data) {
    return api.put(`/classification-tables/${id}`, data)
  },

  delete(id) {
    return api.delete(`/classification-tables/${id}`)
  }
}

export default classificationTableService
