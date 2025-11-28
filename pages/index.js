import { useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'

export default function Login() {
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!username.trim() || username.trim().length < 2) {
      setError('Username must be at least 2 characters long')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: username.trim() }),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/chat')
      } else {
        setError(data.error || 'Login failed')
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Customer Care - Login</title>
      </Head>

      <div className="login-page">
        <div className="login-container">
          <div className="login-card">
            <div className="logo">💬</div>
            <h1>Customer Care</h1>
            <p>Enter your name to start chatting with support</p>
            
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Your name"
                  className="input"
                  disabled={loading}
                  minLength={2}
                  maxLength={50}
                  required
                />
                <small>Minimum 2 characters</small>
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Connecting...' : 'Start Chatting →'}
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

          .login-form {
            width: 100%;
          }

          .form-group {
            margin-bottom: 24px;
            text-align: left;
          }

          .form-group small {
            display: block;
            margin-top: 8px;
            color: var(--text-lighter);
            font-size: 12px;
          }
        `}</style>
      </div>
    </>
  )
}
