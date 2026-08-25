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

export const mapScore = v => v === 3 ? 2 : v === 8 ? 0 : v

export function getModuleScore(answers, questions) {
  const moduleAnswers = answers.filter(a =>
    questions.some(q => q.id === a.questionId)
  )
  if (moduleAnswers.length === 0) return { total: 0, count: 0, average: 0 }
  const total = moduleAnswers.reduce((sum, a) => sum + mapScore(a.value), 0)
  return {
    total,
    count: moduleAnswers.length,
    average: (total / moduleAnswers.length).toFixed(1)
  }
}

export function getOptionByValue(question, value) {
  return question.options.find(o => o.value === value)
}

export function formatRut(value) {
  const clean = value.replace(/[^0-9kK]/g, '').toUpperCase()
  if (!clean) return ''

  let body = clean
  let verifier = ''

  const kIdx = clean.indexOf('K')
  if (kIdx >= 0) {
    body = clean.slice(0, kIdx)
    verifier = 'K'
  } else if (clean.length > 8) {
    body = clean.slice(0, 8)
    verifier = clean.slice(8)
  }

  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return verifier ? `${formattedBody}-${verifier}` : formattedBody
}

export function calculateVerifier(body) {
  let sum = 0
  let multiplier = 2
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier
    multiplier = multiplier === 7 ? 2 : multiplier + 1
  }
  const rest = 11 - (sum % 11)
  if (rest === 11) return '0'
  if (rest === 10) return 'K'
  return rest.toString()
}

export function validateRut(rut) {
  const clean = rut.replace(/[^0-9kK]/g, '').toUpperCase()
  if (!clean) return false
  if (clean.length < 8 || clean.length > 9) return false

  let body, verifier

  const kIdx = clean.indexOf('K')
  if (kIdx >= 0) {
    body = clean.slice(0, kIdx)
    verifier = 'K'
  } else if (clean.length === 9) {
    body = clean.slice(0, 8)
    verifier = clean.slice(8)
  } else if (clean.length === 8) {
    body = clean.slice(0, 7)
    verifier = clean.slice(7)
  } else {
    return false
  }

  const expected = calculateVerifier(body)
  if (expected !== verifier) {
    if (clean.length === 8) {
      body = clean.slice(0, 8)
      const expected2 = calculateVerifier(body)
      if (expected2 === verifier) return true
    }
    return false
  }
  return true
}
