import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(true)
  const [error, setError] = useState('')
  const messagesEndRef = useRef(null)
  const router = useRouter()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Load chat history immediately
    loadChatHistory()
    
    // Set up polling every 3 seconds
    const interval = setInterval(loadChatHistory, 3000)
    return () => clearInterval(interval)
  }, [])

  const loadChatHistory = async () => {
    try {
      console.log('🔄 Loading chat history...')
      const response = await fetch('/api/chat/history')
      const data = await response.json()

      console.log('📨 API Response:', data)

      if (data.success) {
        setMessages(data.messages || [])
        setUsername(data.username || 'User')
        setConnected(true)
        setError('')
      } else if (data.error === 'Not authenticated') {
        console.log('❌ Not authenticated, redirecting to login')
        router.push('/')
      } else {
        setError(data.error || 'Failed to load messages')
        setConnected(false)
      }
    } catch (error) {
      console.error('❌ Error loading chat history:', error)
      setError('Network error. Please check your connection.')
      setConnected(false)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    const message = newMessage.trim()
    if (!message || !connected) return

    console.log('📤 Sending message:', message)

    // Create temporary message immediately
    const tempMessage = {
      id: Date.now().toString(),
      message,
      is_from_user: true,
      created_at: new Date().toISOString(),
      username: username,
      temp: true
    }
    
    setMessages(prev => [...prev, tempMessage])
    setNewMessage('')

    try {
      const response = await fetch('/api/chat/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'Failed to send message')
      }

      console.log('✅ Message sent successfully')
      // Reload messages to get the actual saved message
      loadChatHistory()
    } catch (error) {
      console.error('❌ Error sending message:', error)
      setMessages(prev => 
        prev.map(msg => 
          msg.temp ? { ...msg, failed: true, error: error.message } : msg
        )
      )
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const logout = () => {
    // Clear cookies
    document.cookie = 'user_identifier=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
    document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
    router.push('/')
  }

  if (loading) {
    return (
      <div className="loading">
        <div>Loading chat...</div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Customer Support Chat</title>
      </Head>

      <div className="chat-container">
        <header className="chat-header">
          <div className="header-left">
            <div className="chat-icon">💬</div>
            <div>
              <h2>Customer Support</h2>
              <div className={`status ${connected ? 'connected' : 'disconnected'}`}>
                {connected ? 'Connected' : 'Disconnected'}
              </div>
            </div>
          </div>
          <div className="user-info">
            <span>Hello, {username}</span>
            <button onClick={logout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="error-message" style={{margin: '10px', textAlign: 'center'}}>
            {error}
          </div>
        )}

        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="welcome-message">
              <div className="welcome-icon">👋</div>
              <h3>Welcome to Customer Support!</h3>
              <p>We're here to help you. Start typing your message below.</p>
              <p style={{fontSize: '14px', color: '#666', marginTop: '10px'}}>
                No messages yet. Send your first message to start the conversation.
              </p>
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
                  {message.is_from_user ? 'You' : 'Support Agent'}
                </div>
                <div className="message-content">
                  {message.message}
                  {message.error && (
                    <div style={{fontSize: '12px', color: '#ef4444', marginTop: '5px'}}>
                      Failed: {message.error}
                    </div>
                  )}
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
              placeholder={connected ? "Type your message..." : "Connecting..."}
              className="input"
              disabled={!connected}
              maxLength={1000}
            />
            <button
              onClick={sendMessage}
              disabled={!newMessage.trim() || !connected}
              className="btn btn-primary"
            >
              Send
            </button>
          </div>
          <div style={{fontSize: '12px', color: '#666', textAlign: 'center', marginTop: '10px'}}>
            {connected ? 'Connected to chat server' : 'Disconnected - messages may not send'}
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
          gap: 12px;
        }

        .chat-icon {
          font-size: 24px;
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

        .user-info {
          display: flex;
          align-items: center;
          gap: 16px;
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

        .welcome-message h3 {
          font-size: 20px;
          margin-bottom: 8px;
          color: var(--text-color);
        }

        .message {
          margin: 16px 0;
          padding: 12px 16px;
          border-radius: 16px;
          max-width: 70%;
          word-wrap: break-word;
        }

        .user-message {
          background: var(--primary-color);
          color: white;
          margin-left: auto;
          border-bottom-right-radius: 4px;
        }

        .admin-message {
          background: var(--bg-color);
          color: var(--text-color);
          margin-right: auto;
          border: 1px solid var(--border-color);
          border-bottom-left-radius: 4px;
        }

        .message.failed {
          opacity: 0.6;
          border: 1px solid var(--error-color);
        }

        .message-sender {
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 4px;
          opacity: 0.8;
        }

        .user-message .message-sender {
          color: rgba(255, 255, 255, 0.9);
        }

        .admin-message .message-sender {
          color: var(--primary-color);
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
