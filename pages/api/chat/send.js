import { saveMessage } from '../../../lib/storage'
import { parseCookies } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const cookies = parseCookies(req)
    const userIdentifier = cookies.user_identifier
    const username = cookies.username
    const { message } = req.body
    
    console.log('📨 Sending message:', { userIdentifier, username, message })
    
    if (!userIdentifier || !username) {
      return res.status(401).json({ 
        success: false, 
        error: 'Please login first' 
      })
    }

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Message cannot be empty' 
      })
    }

    await saveMessage(userIdentifier, message.trim(), true, username)
    
    res.json({ success: true, message: 'Message sent successfully' })
  } catch (error) {
    console.error('❌ Send message error:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send message' 
    })
  }
}
