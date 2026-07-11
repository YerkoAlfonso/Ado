import { api } from './api'

const regionService = {
  getAll() {
    return api.get('/regions')
  },

  getComunas(regionId) {
    return api.get(`/regions/${regionId}/comunas`)
  }
}

export default regionService
