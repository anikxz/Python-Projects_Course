import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">📚</span>
        <span className="brand-name">LMS</span>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">{user?.first_name?.[0]?.toUpperCase() || 'U'}</div>
        <div>
          <p className="user-name">{user?.first_name} {user?.last_name}</p>
          <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span>🏠</span> Dashboard
        </NavLink>
        <NavLink to="/courses" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span>📖</span> Courses
        </NavLink>
        {user?.role === 'student' && (
          <NavLink to="/my-enrollments" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span>🎓</span> My Enrollments
          </NavLink>
        )}
        {(user?.role === 'instructor' || user?.role === 'admin') && (
          <NavLink to="/my-courses" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span>✏️</span> My Courses
          </NavLink>
        )}
        {user?.role === 'admin' && (
          <NavLink to="/users" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span>👥</span> Users
          </NavLink>
        )}
        <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span>👤</span> Profile
        </NavLink>
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <span>🚪</span> Logout
      </button>
    </aside>
  )
}
