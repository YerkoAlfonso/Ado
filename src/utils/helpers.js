export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-CL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export function getModuleScore(answers, questions) {
  const moduleAnswers = answers.filter(a =>
    questions.some(q => q.id === a.questionId)
  )
  if (moduleAnswers.length === 0) return { total: 0, count: 0, average: 0 }
  const total = moduleAnswers.reduce((sum, a) => sum + a.value, 0)
  return {
    total,
    count: moduleAnswers.length,
    average: (total / moduleAnswers.length).toFixed(1)
  }
}

export function getOptionByValue(question, value) {
  return question.options.find(o => o.value === value)
}
