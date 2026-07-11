import { api } from './api'

const testService = {
  // Tests
  getAllTests() {
    return api.get('/tests')
  },

  getTestById(id) {
    return api.get(`/tests/${id}`)
  },

  createTest(data) {
    return api.post('/tests', data)
  },

  updateTest(id, data) {
    return api.put(`/tests/${id}`, data)
  },

  deleteTest(id) {
    return api.delete(`/tests/${id}`)
  },

  // Modules
  async getModulesByTest(testId) {
    const test = await api.get(`/tests/${testId}`)
    return test.modules || []
  },

  createModule(data) {
    return api.post(`/tests/${data.testId}/modules`, data)
  },

  updateModule(id, data) {
    return api.put(`/tests/modules/${id}`, data)
  },

  deleteModule(id) {
    return api.delete(`/tests/modules/${id}`)
  },

  async getQuestionsByModule(moduleId) {
    const tests = await api.get('/tests')
    for (const t of tests) {
      const test = await api.get(`/tests/${t.id}`)
      for (const m of test.modules || []) {
        if (m.id === moduleId) return m.questions || []
      }
    }
    return []
  },

  async getQuestionsByTest(testId) {
    const test = await api.get(`/tests/${testId}`)
    const all = []
    for (const m of test.modules || []) {
      all.push(...(m.questions || []))
    }
    return all
  },

  // Question bank
  getAllQuestions() {
    return api.get('/tests/questions/bank')
  },

  getQuestionById(id) {
    return api.get(`/tests/questions/bank/${id}`)
  },

  createQuestion(data) {
    return api.post('/tests/questions/bank', data)
  },

  updateQuestion(id, data) {
    return api.put(`/tests/questions/bank/${id}`, data)
  },

  deleteQuestion(id) {
    return api.delete(`/tests/questions/bank/${id}`)
  },

  // Assign questions to module
  assignQuestionsToModule(moduleId, data) {
    return api.post(`/tests/modules/${moduleId}/assign-questions`, data)
  },

  removeQuestionFromModule(moduleId, questionId) {
    return api.delete(`/tests/modules/${moduleId}/questions/${questionId}`)
  }
}

export default testService
