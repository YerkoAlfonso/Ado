import { useState, useEffect } from 'react'
import UserList from '../components/users/UserList'
import UserForm from '../components/users/UserForm'
import Modal from '../components/layout/Modal'
import userService from '../services/userService'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)

  const load = async () => setUsers(await userService.getAll())
  useEffect(() => { load() }, [])

  const handleNew = () => {
    setEditingUser(null)
    setModalOpen(true)
  }

  const handleEdit = (user) => {
    setEditingUser(user)
    setModalOpen(true)
  }

  const handleSubmit = async (data) => {
    if (editingUser) {
      await userService.update(editingUser.id, data)
    } else {
      await userService.create(data)
    }
    setModalOpen(false)
    setEditingUser(null)
    load()
  }

  const handleDelete = async (user) => {
    if (window.confirm(`¿Eliminar a ${user.nombre} ${user.apellidoPaterno}?`)) {
      await userService.delete(user.id)
      load()
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Usuarios del Sistema</h2>
      <UserList
        users={users}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onNew={handleNew}
      />
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditingUser(null) }} title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}>
        <UserForm user={editingUser} onSubmit={handleSubmit} onCancel={() => { setModalOpen(false); setEditingUser(null) }} />
      </Modal>
    </div>
  )
}
