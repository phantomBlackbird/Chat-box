import { getMessages, getUser } from '../../../lib/storage'
import { parseCookies } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const cookies = parseCookies(req)
    
    if (cookies.admin_authenticated !== 'true') {
      return res.status(401).json({ success: false, error: 'Unauthorized' })
    }

    const { userIdentifier } = req.query
    
    if (!userIdentifier) {
      return res.status(400).json({ success: false, error: 'User identifier required' })
    }

    const messages = await getMessages(userIdentifier)
    const user = await getUser(userIdentifier)

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' })
    }

    console.log('💬 Admin loaded chat for:', userIdentifier, 'messages:', messages.length)
    res.json({ 
      success: true, 
      messages: messages,
      user: {
        username: user.username,
        last_seen: user.last_seen
      }
    })
  } catch (error) {
    console.error('❌ Get user chat error:', error)
    res.status(500).json({ success: false, error: 'Failed to load chat' })
  }
}
