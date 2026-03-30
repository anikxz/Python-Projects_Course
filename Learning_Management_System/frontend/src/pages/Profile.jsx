import { useState } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({ username: user?.username || '', first_name: user?.first_name || '', last_name: user?.last_name || '', bio: user?.bio || '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.put('/auth/profile/', form)
      setUser(res.data)
      setMessage('✅ Profile updated successfully!')
    } catch { setMessage('❌ Update failed.') }
    finally { setLoading(false) }
    setTimeout(() => setMessage(''), 3000)
  }

  return (
    <div className="page">
      <div className="page-header"><h1>My Profile</h1></div>
      <div className="profile-layout">
        <div className="profile-card">
          <div className="profile-avatar">{user?.first_name?.[0]?.toUpperCase()}</div>
          <h2>{user?.first_name} {user?.last_name}</h2>
          <p className="profile-email">{user?.email}</p>
          <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
          <p className="profile-joined">Joined: {new Date(user?.date_joined).toLocaleDateString()}</p>
        </div>
        <div className="profile-form-card">
          <h3>Update Profile</h3>
          {message && <div className={`alert ${message.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{message}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-row">
              <div className="form-group"><label>First Name</label>
                <input value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} /></div>
              <div className="form-group"><label>Last Name</label>
                <input value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} /></div>
            </div>
            <div className="form-group"><label>Username</label>
              <input value={form.username} onChange={e => setForm({...form, username: e.target.value})} /></div>
            <div className="form-group"><label>Bio</label>
              <textarea rows={4} placeholder="Tell us about yourself..." value={form.bio}
                onChange={e => setForm({...form, bio: e.target.value})} /></div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
