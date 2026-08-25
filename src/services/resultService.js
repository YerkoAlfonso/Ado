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
  },

  saveDiagnostico(id, data) {
    return api.put(`/results/${id}/diagnostico`, data)
  },

  saveDescripcionResultados(id, descripcionResultados) {
    return api.put(`/results/${id}/descripcion-resultados`, { descripcionResultados })
  },

  generateDiagnostico(id) {
    return api.post(`/results/${id}/generar-diagnostico`)
  },

  saveRecomendaciones(id, data) {
    return api.put(`/results/${id}/recomendaciones`, data)
  },

  getFirmas(id) {
    return api.get(`/results/${id}/firmas`)
  },

  saveFirmas(id, firmas) {
    return api.put(`/results/${id}/firmas`, firmas)
  },

  saveResumenAnamnesis(id, resumen) {
    return api.put(`/results/${id}/resumen-anamnesis`, { resumenAnamnesis: resumen })
  },

  generateResumen(id) {
    return api.post(`/results/${id}/generar-antecedentes`)
  },

  saveInformeEnviado(id, informeEnviado) {
    return api.put(`/results/${id}/informe-enviado`, { informeEnviado })
  },

  downloadPdf(id) {
    return api.download(`/results/${id}/pdf`)
  }
}

export default resultService
