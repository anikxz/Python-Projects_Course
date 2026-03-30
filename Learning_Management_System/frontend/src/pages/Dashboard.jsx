import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card" style={{ borderTopColor: color }}>
      <div className="stat-icon" style={{ background: color + '20', color }}>{icon}</div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/lms/dashboard/')
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loading">Loading dashboard...</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, <strong>{user?.first_name}</strong> 👋</p>
      </div>

      {data?.role === 'admin' && (
        <>
          <div className="stats-grid">
            <StatCard icon="👥" label="Total Users" value={data.total_users} color="#818cf8" />
            <StatCard icon="📖" label="Total Courses" value={data.total_courses} color="#10b981" />
            <StatCard icon="🎓" label="Total Enrollments" value={data.total_enrollments} color="#f59e0b" />
            <StatCard icon="👨‍🏫" label="Instructors" value={data.role_counts?.instructor} color="#06b6d4" />
          </div>
          <div className="dashboard-section">
            <h2>Role Distribution</h2>
            <div className="role-table">
              {Object.entries(data.role_counts || {}).map(([role, count]) => (
                <div key={role} className="role-row">
                  <span className={`role-badge role-${role}`}>{role}</span>
                  <span className="role-count">{count} users</span>
                </div>
              ))}
            </div>
          </div>
          {data.recent_enrollments?.length > 0 && (
            <div className="dashboard-section">
              <h2>Recent Enrollments</h2>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr><th>Student</th><th>Course</th><th>Date</th></tr>
                  </thead>
                  <tbody>
                    {data.recent_enrollments.map((e, i) => (
                      <tr key={i}>
                        <td>{e.student}</td>
                        <td>{e.course}</td>
                        <td>{new Date(e.date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {data?.role === 'instructor' && (
        <div className="stats-grid">
          <StatCard icon="📖" label="My Courses" value={data.total_courses} color="#818cf8" />
          <StatCard icon="🎓" label="Total Students" value={data.total_students} color="#10b981" />
          <StatCard icon="✅" label="Published" value={data.published_courses} color="#f59e0b" />
        </div>
      )}

      {data?.role === 'student' && (
        <div className="stats-grid">
          <StatCard icon="🎓" label="My Enrollments" value={data.enrolled_courses} color="#818cf8" />
          <StatCard icon="📚" label="Available Courses" value={data.available_courses} color="#10b981" />
        </div>
      )}
    </div>
  )
}
