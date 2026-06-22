import storage from './storage'
import { generateId } from '../utils/helpers'

const KEY = 'users'

const userService = {
  getAll() {
    return storage.get(KEY) || []
  },

  getById(id) {
    const users = this.getAll()
    return users.find(u => u.id === id) || null
  },

  create(data) {
    const users = this.getAll()
    const user = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString().split('T')[0]
    }
    users.push(user)
    storage.set(KEY, users)
    return user
  },

  update(id, data) {
    const users = this.getAll()
    const index = users.findIndex(u => u.id === id)
    if (index === -1) return null
    users[index] = { ...users[index], ...data }
    storage.set(KEY, users)
    return users[index]
  },

  delete(id) {
    const users = this.getAll()
    storage.set(KEY, users.filter(u => u.id !== id))
  }
}

export default userService
