import { setAuthCookie } from '../../../lib/auth'
import { v4 as uuidv4 } from 'uuid'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const { username } = req.body
    
    if (!username || username.trim().length < 2) {
      return res.status(400).json({ 
        success: false, 
        error: 'Username must be at least 2 characters long' 
      })
    }

    const userIdentifier = uuidv4()
    
    console.log('🔐 User login:', { userIdentifier, username: username.trim() })
    
    setAuthCookie(res, 'user_identifier', userIdentifier)
    setAuthCookie(res, 'username', username.trim(), { httpOnly: false })

    res.json({ success: true, userIdentifier })
  } catch (error) {
    console.error('❌ Login error:', error)
    res.status(500).json({ success: false, error: 'Failed to login' })
  }
}
