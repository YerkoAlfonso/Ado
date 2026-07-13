const API_URL = 'http://45.236.130.38:5045/api'

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('ados_token')
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    },
    ...options
  }

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body)
  }

  const res = await fetch(`${API_URL}${endpoint}`, config)

  if (res.status === 401) {
    localStorage.removeItem('ados_token')
    localStorage.removeItem('ados_user')
    window.location.href = '/login'
    throw new Error('No autorizado')
  }

  if (res.status === 204 || res.status === 404) return null

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || data.title || 'Error en la solicitud')
  }

  return data
}

export const api = {
  get: (url) => request(url),
  post: (url, body) => request(url, { method: 'POST', body }),
  put: (url, body) => request(url, { method: 'PUT', body }),
  delete: (url) => request(url, { method: 'DELETE' })
}
