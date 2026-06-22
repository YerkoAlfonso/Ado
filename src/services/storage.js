const STORAGE_PREFIX = 'ados_'

const storage = {
  get(key) {
    try {
      const data = localStorage.getItem(STORAGE_PREFIX + key)
      return data ? JSON.parse(data) : null
    } catch {
      return null
    }
  },

  set(key, data) {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data))
  },

  remove(key) {
    localStorage.removeItem(STORAGE_PREFIX + key)
  },

  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(STORAGE_PREFIX))
      .forEach(k => localStorage.removeItem(k))
  }
}

export default storage
