import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function MyEnrollments() {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/lms/my-enrollments/')
      .then(res => setEnrollments(res.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loading">Loading...</div>

  return (
    <div className="page">
      <div className="page-header"><h1>My Enrollments</h1><span className="count-badge">{enrollments.length} courses</span></div>
      {enrollments.length === 0 ? (
        <div className="empty-state"><span>🎓</span><p>You haven't enrolled in any courses yet.</p>
          <Link to="/courses" className="btn-primary" style={{display:'inline-block',marginTop:'12px'}}>Browse Courses</Link></div>
      ) : (
        <div className="course-grid">
          {enrollments.map(e => (
            <div key={e.id} className="course-card">
              {e.course.thumbnail ? <img src={e.course.thumbnail} className="course-thumb" alt="" />
                : <div className="course-thumb-placeholder">{e.course.title[0]}</div>}
              <div className="course-body">
                {e.course.category && <span className="badge">{e.course.category.name}</span>}
                <Link to={`/courses/${e.course.id}`} className="course-title">{e.course.title}</Link>
                <p className="course-instructor">By {e.course.instructor?.username}</p>
                <p className="course-meta">Enrolled: {new Date(e.enrolled_at).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
