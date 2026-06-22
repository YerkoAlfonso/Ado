import { useState } from 'react'
import UserList from '../components/users/UserList'
import UserForm from '../components/users/UserForm'
import Modal from '../components/layout/Modal'
import userService from '../services/userService'

export default function UsersPage() {
  const [users, setUsers] = useState(userService.getAll())
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)

  const refresh = () => setUsers(userService.getAll())

  const handleNew = () => {
    setEditingUser(null)
    setModalOpen(true)
  }

  const handleEdit = (user) => {
    setEditingUser(user)
    setModalOpen(true)
  }

  const handleSubmit = (data) => {
    if (editingUser) {
      userService.update(editingUser.id, data)
    } else {
      userService.create(data)
    }
    setModalOpen(false)
    setEditingUser(null)
    refresh()
  }

  const handleDelete = (user) => {
    if (window.confirm(`¿Eliminar a ${user.nombre} ${user.apellidoPaterno}?`)) {
      userService.delete(user.id)
      refresh()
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
