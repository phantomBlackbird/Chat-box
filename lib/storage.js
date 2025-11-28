// Simple in-memory storage (works without database)
let messages = new Map()
let users = new Map()

// Add some initial demo data for testing
messages.set('demo-user', [
  {
    id: 1,
    user_identifier: 'demo-user',
    username: 'Demo User',
    message: 'Welcome to customer support! How can we help you today?',
    is_from_user: false,
    created_at: new Date().toISOString()
  }
])

users.set('demo-user', {
  user_identifier: 'demo-user',
  username: 'Demo User',
  last_seen: new Date().toISOString()
})

export function saveMessage(userIdentifier, message, isFromUser, username) {
  console.log('💾 Saving message:', { userIdentifier, message, isFromUser, username })
  
  if (!messages.has(userIdentifier)) {
    messages.set(userIdentifier, [])
    console.log('📝 Created new message array for user:', userIdentifier)
  }
  
  const messageObj = {
    id: Date.now() + Math.random(),
    user_identifier: userIdentifier,
    username: username,
    message: message,
    is_from_user: isFromUser,
    created_at: new Date().toISOString()
  }
  
  const userMessages = messages.get(userIdentifier)
  userMessages.push(messageObj)
  
  // Update user
  users.set(userIdentifier, {
    user_identifier: userIdentifier,
    username: username,
    last_seen: new Date().toISOString()
  })
  
  console.log('✅ Message saved. Total messages for user:', userMessages.length)
  return Promise.resolve(messageObj)
}

export function getMessages(userIdentifier) {
  const userMessages = messages.get(userIdentifier) || []
  console.log('📨 Retrieving messages for', userIdentifier, 'count:', userMessages.length)
  return Promise.resolve(userMessages)
}

export function getUsers() {
  const userList = Array.from(users.values())
  console.log('👥 Retrieving users:', userList.length)
  return Promise.resolve(userList)
}

export function getUser(userIdentifier) {
  const user = users.get(userIdentifier)
  console.log('🔍 Getting user:', userIdentifier, 'found:', !!user)
  return Promise.resolve(user)
}

// Debug function to see current state
export function debugStorage() {
  console.log('🐛 Storage Debug:')
  console.log('   Users:', Array.from(users.keys()))
  console.log('   Messages by user:')
  messages.forEach((msgs, userId) => {
    console.log(`     ${userId}: ${msgs.length} messages`)
  })
}
