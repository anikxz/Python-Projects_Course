import { useState, useEffect } from 'react'
import api from '../api/axios'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    api.get('/auth/users/')
      .then(res => setUsers(res.data))
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter ? users.filter(u => u.role === filter) : users

  if (loading) return <div className="page-loading">Loading...</div>

  return (
    <div className="page">
      <div className="page-header"><h1>All Users</h1><span className="count-badge">{users.length} total</span></div>
      <div className="filter-bar" style={{marginBottom:'20px'}}>
        {['', 'admin', 'instructor', 'student'].map(role => (
          <button key={role} className={`cat-btn ${filter === role ? 'active' : ''}`} onClick={() => setFilter(role)}>
            {role || 'All'}
          </button>
        ))}
      </div>
      <div className="table-wrapper">
        <table className="data-table">
          <thead><tr><th>#</th><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr key={u.id}>
                <td>{i + 1}</td>
                <td>{u.first_name} {u.last_name}</td>
                <td>@{u.username}</td>
                <td>{u.email}</td>
                <td><span className={`role-badge role-${u.role}`}>{u.role}</span></td>
                <td>{new Date(u.date_joined).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
