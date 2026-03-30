import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Courses() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState('')
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(null)
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', category_id: '', price: 0, thumbnail: '' })
  const [formError, setFormError] = useState('')

  useEffect(() => {
    fetchCourses()
    api.get('/lms/categories/').then(res => setCategories(res.data)).catch(() => {})
  }, [search, selectedCat])

  const fetchCourses = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (selectedCat) params.append('category', selectedCat)
    api.get(`/lms/courses/?${params}`)
      .then(res => setCourses(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  const handleEnroll = async (courseId) => {
    setEnrolling(courseId)
    try {
      await api.post(`/lms/courses/${courseId}/enroll/`)
      setMessage('✅ Enrolled successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage('❌ ' + (err.response?.data?.error || 'Enrollment failed.'))
      setTimeout(() => setMessage(''), 3000)
    } finally {
      setEnrolling(null)
    }
  }

  const handleAddCourse = async (e) => {
    e.preventDefault()
    setFormError('')
    try {
      await api.post('/lms/courses/', form)
      setShowForm(false)
      setForm({ title: '', description: '', category_id: '', price: 0, thumbnail: '' })
      fetchCourses()
    } catch (err) {
      const data = err.response?.data
      setFormError(data ? Object.values(data).flat()[0] : 'Failed to add course.')
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Courses</h1>
        {(user?.role === 'instructor' || user?.role === 'admin') && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Course'}
          </button>
        )}
      </div>

      {message && <div className={`alert ${message.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

      {showForm && (
        <div className="form-card">
          <h3>Add New Course</h3>
          {formError && <div className="alert alert-error">{formError}</div>}
          <form onSubmit={handleAddCourse} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input type="text" placeholder="Course title" value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                  <option value="">— Select —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={3} placeholder="Course description" value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price ($)</label>
                <input type="number" min="0" step="0.01" value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Thumbnail URL</label>
                <input type="url" placeholder="https://..." value={form.thumbnail}
                  onChange={e => setForm({ ...form, thumbnail: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn-primary">Add Course</button>
          </form>
        </div>
      )}

      <div className="filter-bar">
        <input className="search-input" type="text" placeholder="Search courses or instructors..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <div className="cat-filters">
          <button className={`cat-btn ${!selectedCat ? 'active' : ''}`} onClick={() => setSelectedCat('')}>All</button>
          {categories.map(c => (
            <button key={c.id} className={`cat-btn ${selectedCat === String(c.id) ? 'active' : ''}`}
              onClick={() => setSelectedCat(String(c.id))}>{c.name}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="page-loading">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="empty-state"><span>📭</span><p>No courses found.</p></div>
      ) : (
        <div className="course-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              {course.thumbnail ? (
                <img src={course.thumbnail} alt={course.title} className="course-thumb" />
              ) : (
                <div className="course-thumb-placeholder">{course.title[0]}</div>
              )}
              <div className="course-body">
                {course.category && <span className="badge">{course.category.name}</span>}
                <Link to={`/courses/${course.id}`} className="course-title">{course.title}</Link>
                <p className="course-instructor">By {course.instructor?.username}</p>
                <p className="course-desc">{course.description.slice(0, 90)}{course.description.length > 90 ? '...' : ''}</p>
                <div className="course-footer">
                  <span className="course-price">{Number(course.price) === 0 ? 'Free' : `$${course.price}`}</span>
                  <span className="course-enrolled">{course.enrollment_count} enrolled</span>
                </div>
                {user?.role === 'student' && (
                  <button className="btn-enroll" onClick={() => handleEnroll(course.id)} disabled={enrolling === course.id}>
                    {enrolling === course.id ? 'Enrolling...' : 'Enroll Now'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
