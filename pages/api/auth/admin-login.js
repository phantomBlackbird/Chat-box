import { setAuthCookie } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    const { password } = req.body
    
    if (password === 'admin123') {
      setAuthCookie(res, 'admin_authenticated', 'true')
      res.json({ success: true })
    } else {
      res.status(401).json({ 
        success: false, 
        error: 'Invalid password' 
      })
    }
  } catch (error) {
    console.error('Admin login error:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Login failed' 
    })
  }
}
