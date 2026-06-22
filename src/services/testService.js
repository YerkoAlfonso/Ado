import storage from './storage'
import { generateId } from '../utils/helpers'

const TESTS_KEY = 'tests'
const MODULES_KEY = 'modules'
const QUESTIONS_KEY = 'questions'

const testService = {
  // Tests
  getAllTests() {
    return storage.get(TESTS_KEY) || []
  },

  getTestById(id) {
    const tests = this.getAllTests()
    return tests.find(t => t.id === id) || null
  },

  createTest(data) {
    const tests = this.getAllTests()
    const test = { ...data, id: generateId(), createdAt: new Date().toISOString().split('T')[0] }
    tests.push(test)
    storage.set(TESTS_KEY, tests)
    return test
  },

  updateTest(id, data) {
    const tests = this.getAllTests()
    const index = tests.findIndex(t => t.id === id)
    if (index === -1) return null
    tests[index] = { ...tests[index], ...data }
    storage.set(TESTS_KEY, tests)
    return tests[index]
  },

  deleteTest(id) {
    const tests = this.getAllTests()
    storage.set(TESTS_KEY, tests.filter(t => t.id !== id))

    const modules = this.getAllModules()
    const modsToDelete = modules.filter(m => m.testId === id)
    const modIds = modsToDelete.map(m => m.id)
    storage.set(MODULES_KEY, modules.filter(m => m.testId !== id))

    const questions = this.getAllQuestions()
    storage.set(QUESTIONS_KEY, questions.filter(q => !modIds.includes(q.moduleId)))
  },

  // Modules
  getAllModules() {
    return storage.get(MODULES_KEY) || []
  },

  getModulesByTest(testId) {
    const modules = this.getAllModules()
    return modules.filter(m => m.testId === testId).sort((a, b) => a.order - b.order)
  },

  getModuleById(id) {
    const modules = this.getAllModules()
    return modules.find(m => m.id === id) || null
  },

  createModule(data) {
    const modules = this.getAllModules()
    const module = { ...data, id: generateId() }
    modules.push(module)
    storage.set(MODULES_KEY, modules)
    return module
  },

  updateModule(id, data) {
    const modules = this.getAllModules()
    const index = modules.findIndex(m => m.id === id)
    if (index === -1) return null
    modules[index] = { ...modules[index], ...data }
    storage.set(MODULES_KEY, modules)
    return modules[index]
  },

  deleteModule(id) {
    const modules = this.getAllModules()
    storage.set(MODULES_KEY, modules.filter(m => m.id !== id))

    const questions = this.getAllQuestions()
    storage.set(QUESTIONS_KEY, questions.filter(q => q.moduleId !== id))
  },

  // Questions
  getAllQuestions() {
    return storage.get(QUESTIONS_KEY) || []
  },

  getQuestionsByModule(moduleId) {
    const questions = this.getAllQuestions()
    return questions.filter(q => q.moduleId === moduleId).sort((a, b) => a.order - b.order)
  },

  getQuestionsByTest(testId) {
    const modules = this.getModulesByTest(testId)
    const allQuestions = this.getAllQuestions()
    return allQuestions.filter(q => modules.some(m => m.id === q.moduleId))
  },

  getQuestionById(id) {
    const questions = this.getAllQuestions()
    return questions.find(q => q.id === id) || null
  },

  createQuestion(data) {
    const questions = this.getAllQuestions()
    const q = { ...data, id: generateId() }
    questions.push(q)
    storage.set(QUESTIONS_KEY, questions)
    return q
  },

  updateQuestion(id, data) {
    const questions = this.getAllQuestions()
    const index = questions.findIndex(q => q.id === id)
    if (index === -1) return null
    questions[index] = { ...questions[index], ...data }
    storage.set(QUESTIONS_KEY, questions)
    return questions[index]
  },

  deleteQuestion(id) {
    const questions = this.getAllQuestions()
    storage.set(QUESTIONS_KEY, questions.filter(q => q.id !== id))
  }
}

export default testService
