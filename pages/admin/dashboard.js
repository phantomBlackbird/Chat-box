import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    loadActiveUsers()
    const interval = setInterval(loadActiveUsers, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadActiveUsers = async () => {
    try {
      const response = await fetch('/api/admin/users')
      const data = await response.json()

      if (data.success) {
        setUsers(data.users)
        setError('')
      } else if (data.error === 'Unauthorized') {
        router.push('/admin/login')
      } else {
        setError(data.error)
      }
    } catch (error) {
      console.error('Error loading users:', error)
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    document.cookie = 'admin_authenticated=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
    router.push('/admin/login')
  }

  if (loading) {
    return (
      <div className="loading">
        <div>Loading dashboard...</div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Admin Dashboard - Customer Care</title>
      </Head>

      <div className="admin-container">
        <header className="content-header">
          <h1>Admin Dashboard</h1>
          <button onClick={logout} className="btn btn-danger">
            Logout
          </button>
        </header>

        <div className="main-content">
          <h2>Active Users ({users.length})</h2>
          
          {error && <div className="error-message">{error}</div>}

          {users.length === 0 ? (
            <div className="no-users">
              <p>No active users found</p>
            </div>
          ) : (
            <div className="users-grid">
              {users.map((user) => (
                <div key={user.user_identifier} className="user-card">
                  <h3>{user.username}</h3>
                  <p><strong>Last Active:</strong> {new Date(user.last_seen).toLocaleString()}</p>
                  <p><strong>Messages:</strong> {user.message_count}</p>
                  <p><strong>Last Message:</strong> {user.last_message}</p>
                  <button 
                    onClick={() => window.location.href = `/admin/chat-room?user=${user.user_identifier}&username=${encodeURIComponent(user.username)}`}
                    className="btn btn-primary"
                  >
                    Chat with User
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .admin-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          min-height: 100vh;
        }

        .content-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border-color);
        }

        .users-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .user-card {
          background: var(--bg-color);
          padding: 20px;
          border-radius: 8px;
          box-shadow: var(--shadow);
          border: 1px solid var(--border-color);
        }

        .user-card h3 {
          margin-bottom: 15px;
          color: var(--primary-color);
        }

        .user-card p {
          margin: 8px 0;
          color: var(--text-light);
        }

        .no-users {
          text-align: center;
          padding: 40px;
          color: var(--text-light);
        }
      `}</style>
    </>
  )
}
