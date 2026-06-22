import storage from './storage'
import { initialTests, initialModules, initialQuestions, initialPatients } from '../data/mockData'

export function initMockData() {
  if (!storage.get('_initialized')) {
    storage.set('tests', initialTests)
    storage.set('modules', initialModules)
    storage.set('questions', initialQuestions)
    storage.set('patients', initialPatients)
    storage.set('results', [])
    storage.set('answers', [])
    storage.set('_initialized', true)
  }
}
