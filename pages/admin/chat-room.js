import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'

export default function AdminChatRoom() {
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const messagesEndRef = useRef(null)
  const router = useRouter()
  const { user: userIdentifier, username } = router.query

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (userIdentifier && username) {
      loadUserChat()
      const interval = setInterval(loadUserChat, 3000)
      return () => clearInterval(interval)
    }
  }, [userIdentifier, username])

  const loadUserChat = async () => {
    if (!userIdentifier) return

    try {
      const response = await fetch(`/api/admin/user-chat?userIdentifier=${userIdentifier}`)
      const data = await response.json()

      if (data.success) {
        setMessages(data.messages)
        setUser(data.user)
        setConnected(true)
      } else if (data.error === 'Unauthorized') {
        router.push('/admin/login')
      }
    } catch (error) {
      console.error('Error loading chat:', error)
      setConnected(false)
    } finally {
      setLoading(false)
    }
  }

  const sendReply = async () => {
    const message = newMessage.trim()
    if (!message || !connected || !userIdentifier) return

    const tempMessage = {
      id: Date.now().toString(),
      message,
      is_from_user: false,
      created_at: new Date().toISOString(),
      username: 'Admin',
      temp: true
    }
    
    setMessages(prev => [...prev, tempMessage])
    setNewMessage('')

    try {
      const response = await fetch('/api/admin/send-reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userIdentifier,
          message,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error)
      }

      loadUserChat()
    } catch (error) {
      console.error('Error sending reply:', error)
      setMessages(prev => 
        prev.map(msg => 
          msg.temp ? { ...msg, failed: true } : msg
        )
      )
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendReply()
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div>Loading chat...</div>
      </div>
    )
  }

  if (!userIdentifier || !username) {
    return (
      <div className="error-message">
        Invalid user. <a href="/admin/dashboard">Return to dashboard</a>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Chat with {username} - Admin</title>
      </Head>

      <div className="chat-container">
        <header className="chat-header">
          <div className="header-left">
            <button onClick={() => router.push('/admin/dashboard')} className="btn-back">
              ← Back
            </button>
            <div>
              <h2>Chat with {username}</h2>
              <div className={`status ${connected ? 'connected' : 'disconnected'}`}>
                {connected ? 'Connected' : 'Disconnected'}
              </div>
            </div>
          </div>
          <div className="user-info">
            <span>Support Agent</span>
          </div>
        </header>

        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="welcome-message">
              <div className="welcome-icon">💬</div>
              <h3>Start a conversation with {username}</h3>
              <p>This is the beginning of your chat. Send a message to get started.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.is_from_user ? 'user-message' : 'admin-message'} ${
                  message.failed ? 'failed' : ''
                }`}
              >
                <div className="message-sender">
                  {message.is_from_user ? username : 'You'}
                </div>
                <div className="message-content">
                  {message.message}
                </div>
                <div className="message-time">
                  {new Date(message.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {message.failed && ' (Failed)'}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-container">
          <div className="input-group">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={connected ? "Type your reply..." : "Connecting..."}
              className="input"
              disabled={!connected}
              maxLength={1000}
            />
            <button
              onClick={sendReply}
              disabled={!newMessage.trim() || !connected}
              className="btn btn-primary"
            >
              Send
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .chat-container {
          max-width: 800px;
          height: 100vh;
          margin: 0 auto;
          background: var(--bg-color);
          display: flex;
          flex-direction: column;
        }

        .chat-header {
          background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
          color: white;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .btn-back {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.3);
          padding: 10px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
        }

        .header-left h2 {
          font-size: 20px;
          font-weight: 600;
        }

        .status {
          font-size: 12px;
          opacity: 0.9;
          margin-top: 2px;
        }

        .status.connected {
          color: #10b981;
        }

        .status.disconnected {
          color: #ef4444;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          background: var(--bg-light);
        }

        .welcome-message {
          text-align: center;
          padding: 40px 20px;
          color: var(--text-light);
        }

        .welcome-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .message {
          margin: 16px 0;
          padding: 12px 16px;
          border-radius: 16px;
          max-width: 70%;
          word-wrap: break-word;
        }

        .user-message {
          background: var(--bg-color);
          color: var(--text-color);
          margin-right: auto;
          border: 1px solid var(--border-color);
        }

        .admin-message {
          background: var(--primary-color);
          color: white;
          margin-left: auto;
        }

        .message-sender {
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 4px;
          opacity: 0.8;
        }

        .message-time {
          font-size: 11px;
          opacity: 0.7;
          margin-top: 4px;
          text-align: right;
        }

        .chat-input-container {
          padding: 20px 24px;
          border-top: 1px solid var(--border-color);
          background: var(--bg-color);
        }

        .input-group {
          display: flex;
          gap: 12px;
        }
      `}</style>
    </>
  )
}
