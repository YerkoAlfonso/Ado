import { api } from './api'

const resultService = {
  getAll() {
    return api.get('/results')
  },

  getById(id) {
    return api.get(`/results/${id}`)
  },

  getByPatient(patientId) {
    return api.get(`/results/by-patient/${patientId}`)
  },

  create(data) {
    return api.post('/results', data)
  },

  complete(id) {
    return api.put(`/results/${id}/complete`)
  },

  delete(id) {
    return api.delete(`/results/${id}`)
  },

  getAnswers(resultId) {
    return api.get(`/results/${resultId}/answers`)
  },

  saveAnswer(data) {
    return api.post('/results/answers', { answers: [data] })
  },

  saveAnswers(answerList) {
    return api.post('/results/answers', { answers: answerList })
  }
}

export default resultService
