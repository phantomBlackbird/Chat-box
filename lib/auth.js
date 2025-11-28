import { serialize } from 'cookie'

export function setAuthCookie(res, name, value, options = {}) {
  const cookie = serialize(name, value, {
    path: '/',
    httpOnly: name.includes('_identifier') || name === 'admin_authenticated',
    maxAge: 30 * 24 * 60 * 60,
    ...options,
  })
  
  res.setHeader('Set-Cookie', cookie)
}

export function parseCookies(req) {
  const cookie = req.headers?.cookie || ''
  return cookie.split(';').reduce((acc, current) => {
    const [name, value] = current.trim().split('=')
    acc[name] = decodeURIComponent(value)
    return acc
  }, {})
}
