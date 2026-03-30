import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function MyCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/lms/instructor/courses/')
      .then(res => setCourses(res.data))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return
    await api.delete(`/lms/courses/${id}/`)
    setCourses(prev => prev.filter(c => c.id !== id))
  }

  if (loading) return <div className="page-loading">Loading...</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Courses</h1>
        <button className="btn-primary" onClick={() => navigate('/courses')}>+ Add Course</button>
      </div>
      {courses.length === 0 ? (
        <div className="empty-state"><span>📖</span><p>You haven't created any courses yet.</p></div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead><tr><th>Title</th><th>Category</th><th>Price</th><th>Enrolled</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {courses.map(c => (
                <tr key={c.id}>
                  <td><Link to={`/courses/${c.id}`} className="table-link">{c.title}</Link></td>
                  <td>{c.category?.name || '—'}</td>
                  <td>{Number(c.price) === 0 ? 'Free' : `$${c.price}`}</td>
                  <td>{c.enrollment_count}</td>
                  <td><span className={`status-badge ${c.is_published ? 'published' : 'draft'}`}>{c.is_published ? 'Published' : 'Draft'}</span></td>
                  <td>
                    <div style={{display:'flex',gap:'8px'}}>
                      <button className="btn-outline-sm" onClick={() => navigate(`/courses/${c.id}`)}>Edit</button>
                      <button className="btn-danger-sm" onClick={() => handleDelete(c.id, c.title)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
