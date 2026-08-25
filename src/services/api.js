const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5045/api'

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
    window.location.href = '/'
    throw new Error('No autorizado')
  }

  if (res.status === 204 || res.status === 404) return null

  const text = await res.text()

  if (!res.ok) {
    let data = {}
    try { data = text ? JSON.parse(text) : {} } catch { /* respuesta sin cuerpo JSON */ }
    throw new Error(data.message || data.title || data.error || 'Error en la solicitud')
  }

  return text ? JSON.parse(text) : null
}

export const api = {
  get: (url) => request(url),
  post: (url, body) => request(url, { method: 'POST', body }),
  put: (url, body) => request(url, { method: 'PUT', body }),
  delete: (url) => request(url, { method: 'DELETE' }),
  async download(url) {
    const token = localStorage.getItem('ados_token')
    const res = await fetch(`${API_URL}${url}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })

    if (res.status === 401) {
      localStorage.removeItem('ados_token')
      localStorage.removeItem('ados_user')
      window.location.href = '/'
      throw new Error('No autorizado')
    }

    if (!res.ok) {
      throw new Error('Error al descargar el archivo')
    }

    return res.blob()
  }
}
