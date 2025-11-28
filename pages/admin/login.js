import { useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!password) {
      setError('Please enter password')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/admin/dashboard')
      } else {
        setError(data.error || 'Invalid password')
      }
    } catch (error) {
      console.error('Admin login error:', error)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Admin Login - Customer Care</title>
      </Head>

      <div className="login-page">
        <div className="login-container">
          <div className="login-card">
            <div className="logo">🔧</div>
            <h1>Admin Login</h1>
            <p>Enter password to access admin dashboard</p>
            
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Admin password"
                  className="input"
                  disabled={loading}
                  required
                />
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login to Dashboard →'}
              </button>
            </form>

            {error && <div className="error-message">{error}</div>}
          </div>
        </div>

        <style jsx>{`
          .login-page {
            min-height: 100vh;
            background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }

          .login-container {
            width: 100%;
            max-width: 400px;
          }

          .login-card {
            background: var(--bg-color);
            padding: 40px 30px;
            border-radius: 20px;
            box-shadow: var(--shadow-lg);
            text-align: center;
          }

          .logo {
            font-size: 48px;
            margin-bottom: 16px;
          }

          .login-card h1 {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 8px;
            color: var(--text-color);
          }

          .login-card p {
            color: var(--text-light);
            margin-bottom: 32px;
            font-size: 16px;
          }
        `}</style>
      </div>
    </>
  )
}
