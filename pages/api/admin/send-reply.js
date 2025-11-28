import { saveMessage, getUser } from '../../../lib/storage'
import { parseCookies } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const cookies = parseCookies(req)
    
    if (cookies.admin_authenticated !== 'true') {
      return res.status(401).json({ success: false, error: 'Unauthorized' })
    }

    const { userIdentifier, message } = req.body
    
    console.log('📤 Admin sending reply:', { userIdentifier, message })
    
    if (!userIdentifier || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'User identifier and message are required' 
      })
    }

    const user = await getUser(userIdentifier)
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' })
    }

    await saveMessage(userIdentifier, message.trim(), false, 'Admin')
    
    res.json({ success: true, message: 'Reply sent successfully' })
  } catch (error) {
    console.error('❌ Send reply error:', error)
    res.status(500).json({ success: false, error: 'Failed to send reply' })
  }
}
