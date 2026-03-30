import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password/', { email })
      setToken(res.data.reset_token)
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-icon">🔑</span>
          <h1>Forgot Password</h1>
          <p>Enter your email to get a reset token</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {token ? (
          <div className="success-box">
            <p>✅ Your reset token:</p>
            <code className="token-display">{token}</code>
            <p className="token-hint">Copy this token and use it on the reset password page.</p>
            <Link to="/reset-password" className="btn-primary btn-full" style={{display:'block',textAlign:'center',marginTop:'16px'}}>
              Go to Reset Password
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="Enter your registered email" value={email}
                onChange={e => setEmail(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading ? 'Sending...' : 'Get Reset Token'}
            </button>
          </form>
        )}
        <div className="auth-links">
          <Link to="/login">← Back to Login</Link>
        </div>
      </div>
    </div>
  )
}
