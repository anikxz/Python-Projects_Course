import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function CourseDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})

  useEffect(() => {
    api.get(`/lms/courses/${id}/`)
      .then(res => { setCourse(res.data); setForm({ title: res.data.title, description: res.data.description, price: res.data.price }) })
      .catch(() => navigate('/courses'))
      .finally(() => setLoading(false))
  }, [id])

  const handleEnroll = async () => {
    try {
      await api.post(`/lms/courses/${id}/enroll/`)
      setMessage('✅ Enrolled successfully!')
    } catch (err) {
      setMessage('❌ ' + (err.response?.data?.error || 'Failed.'))
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this course?')) return
    await api.delete(`/lms/courses/${id}/`)
    navigate('/courses')
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      const res = await api.put(`/lms/courses/${id}/`, form)
      setCourse(res.data)
      setEditing(false)
      setMessage('✅ Course updated.')
    } catch { setMessage('❌ Update failed.') }
  }

  if (loading) return <div className="page-loading">Loading...</div>
  if (!course) return null

  const canManage = user?.role === 'admin' || (user?.role === 'instructor' && course.instructor?.id === user.id)

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate('/courses')}>← Back</button>
      {message && <div className={`alert ${message.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

      <div className="detail-layout">
        <div className="detail-cover">
          {course.thumbnail
            ? <img src={course.thumbnail} alt={course.title} />
            : <div className="detail-cover-placeholder">{course.title[0]}</div>}
        </div>
        <div className="detail-info">
          {course.category && <span className="badge">{course.category.name}</span>}
          {editing ? (
            <form onSubmit={handleUpdate} className="auth-form" style={{marginTop:'12px'}}>
              <div className="form-group"><label>Title</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required /></div>
              <div className="form-group"><label>Description</label>
                <textarea rows={4} value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
              <div className="form-group"><label>Price</label>
                <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} /></div>
              <div style={{display:'flex',gap:'10px'}}>
                <button type="submit" className="btn-primary">Save</button>
                <button type="button" className="btn-outline-sm" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="detail-title">{course.title}</h1>
              <p className="detail-meta">By <strong>{course.instructor?.username}</strong></p>
              <p className="detail-meta">{course.enrollment_count} students enrolled</p>
              <p className="detail-price">{Number(course.price) === 0 ? 'Free' : `$${course.price}`}</p>
              <p className="detail-desc">{course.description}</p>
              <div style={{display:'flex',gap:'10px',marginTop:'20px',flexWrap:'wrap'}}>
                {user?.role === 'student' && (
                  <button className="btn-primary" onClick={handleEnroll}>Enroll Now</button>
                )}
                {canManage && (
                  <>
                    <button className="btn-outline-sm" onClick={() => setEditing(true)}>Edit</button>
                    <button className="btn-danger" onClick={handleDelete}>Delete</button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
