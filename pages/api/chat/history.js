import { getMessages } from '../../../lib/storage'
import { parseCookies } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const cookies = parseCookies(req)
    const userIdentifier = cookies.user_identifier
    const username = cookies.username
    
    console.log('🔍 Chat history request:', { 
      userIdentifier: userIdentifier ? 'present' : 'missing',
      username: username || 'missing'
    })
    
    if (!userIdentifier) {
      console.log('❌ No user identifier found in cookies')
      return res.status(401).json({ success: false, error: 'Not authenticated' })
    }

    console.log('📖 Loading chat history for user:', userIdentifier)
    const messages = await getMessages(userIdentifier)
    
    console.log('✅ Retrieved messages:', messages.length)
    
    res.json({ 
      success: true, 
      messages: messages || [],
      username: username || 'User'
    })
  } catch (error) {
    console.error('❌ Get chat history error:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Failed to load chat history: ' + error.message
    })
  }
}
