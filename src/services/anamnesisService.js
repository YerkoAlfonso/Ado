import { api } from './api'

const anamnesisService = {
  // Templates
  getAllTemplates() {
    return api.get('/anamnesis/templates')
  },

  getTemplateById(id) {
    return api.get(`/anamnesis/templates/${id}`)
  },

  createTemplate(data) {
    return api.post('/anamnesis/templates', data)
  },

  updateTemplate(id, data) {
    return api.put(`/anamnesis/templates/${id}`, data)
  },

  deleteTemplate(id) {
    return api.delete(`/anamnesis/templates/${id}`)
  },

  // Question bank
  getAllQuestions() {
    return api.get('/anamnesis/questions/bank')
  },

  getQuestionById(id) {
    return api.get(`/anamnesis/questions/bank/${id}`)
  },

  createQuestion(data) {
    return api.post('/anamnesis/questions/bank', data)
  },

  updateQuestion(id, data) {
    return api.put(`/anamnesis/questions/bank/${id}`, data)
  },

  deleteQuestion(id) {
    return api.delete(`/anamnesis/questions/bank/${id}`)
  },

  // Assign questions to template
  assignQuestionsToTemplate(templateId, data) {
    return api.post(`/anamnesis/templates/${templateId}/assign-questions`, data)
  },

  removeQuestionFromTemplate(templateId, questionId) {
    return api.delete(`/anamnesis/templates/${templateId}/questions/${questionId}`)
  },

  // Modules
  createModule(templateId, data) {
    return api.post(`/anamnesis/templates/${templateId}/modules`, data)
  },

  updateModule(moduleId, data) {
    return api.put(`/anamnesis/modules/${moduleId}`, data)
  },

  deleteModule(moduleId) {
    return api.delete(`/anamnesis/modules/${moduleId}`)
  },

  assignQuestionsToModule(moduleId, questionIds) {
    return api.put(`/anamnesis/modules/${moduleId}/questions`, { questionIds })
  },

  removeQuestionFromModule(moduleId, questionId) {
    return api.delete(`/anamnesis/modules/${moduleId}/questions/${questionId}`)
  },

  // Records
  getAllRecords() {
    return api.get('/anamnesis/all-records')
  },

  getByPatient(patientId) {
    return api.get(`/anamnesis/by-patient/${patientId}`)
  },

  saveRecord(data) {
    return api.post('/anamnesis/records', data)
  },

  updateRecordAnswers(id, data) {
    return api.put(`/anamnesis/records/${id}/answers`, data)
  },

  deleteRecord(id) {
    return api.delete(`/anamnesis/records/${id}`)
  }
}

export default anamnesisService
