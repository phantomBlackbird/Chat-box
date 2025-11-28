import { getUsers, getMessages } from '../../../lib/storage'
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

    const users = await getUsers()
    
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const messages = await getMessages(user.user_identifier)
        const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null
        
        return {
          user_identifier: user.user_identifier,
          username: user.username,
          last_seen: user.last_seen,
          message_count: messages.length,
          last_message: lastMessage ? lastMessage.message : 'No messages yet'
        }
      })
    )

    console.log('👥 Admin retrieved users:', usersWithStats.length)
    res.json({ success: true, users: usersWithStats })
  } catch (error) {
    console.error('❌ Get active users error:', error)
    res.status(500).json({ success: false, error: 'Failed to load users' })
  }
}
