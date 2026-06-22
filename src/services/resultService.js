import storage from './storage'
import { generateId } from '../utils/helpers'

const RESULTS_KEY = 'results'
const ANSWERS_KEY = 'answers'

const resultService = {
  getAll() {
    return storage.get(RESULTS_KEY) || []
  },

  getById(id) {
    const results = this.getAll()
    return results.find(r => r.id === id) || null
  },

  getByPatient(patientId) {
    const results = this.getAll()
    return results.filter(r => r.patientId === patientId)
  },

  getByTest(testId) {
    const results = this.getAll()
    return results.filter(r => r.testId === testId)
  },

  create(data) {
    const results = this.getAll()
    const result = {
      ...data,
      id: generateId(),
      date: new Date().toISOString().split('T')[0],
      status: 'pending'
    }
    results.push(result)
    storage.set(RESULTS_KEY, results)
    return result
  },

  complete(id) {
    const results = this.getAll()
    const index = results.findIndex(r => r.id === id)
    if (index === -1) return null
    results[index].status = 'complete'
    storage.set(RESULTS_KEY, results)
    return results[index]
  },

  delete(id) {
    const results = this.getAll()
    storage.set(RESULTS_KEY, results.filter(r => r.id !== id))

    const answers = this.getAnswers()
    storage.set(ANSWERS_KEY, answers.filter(a => a.testResultId !== id))
  },

  // Answers
  getAnswers(resultId) {
    const answers = storage.get(ANSWERS_KEY) || []
    return resultId ? answers.filter(a => a.testResultId === resultId) : answers
  },

  saveAnswer(data) {
    const answers = storage.get(ANSWERS_KEY) || []
    const existing = answers.findIndex(
      a => a.testResultId === data.testResultId && a.questionId === data.questionId
    )
    if (existing !== -1) {
      answers[existing] = { ...answers[existing], ...data }
    } else {
      answers.push({ ...data, id: generateId() })
    }
    storage.set(ANSWERS_KEY, answers)
  },

  saveAnswers(answerList) {
    const answers = storage.get(ANSWERS_KEY) || []
    answerList.forEach(data => {
      const existing = answers.findIndex(
        a => a.testResultId === data.testResultId && a.questionId === data.questionId
      )
      if (existing !== -1) {
        answers[existing] = { ...answers[existing], ...data }
      } else {
        answers.push({ ...data, id: generateId() })
      }
    })
    storage.set(ANSWERS_KEY, answers)
  }
}

export default resultService
