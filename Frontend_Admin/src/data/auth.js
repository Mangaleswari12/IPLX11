const SESSION_KEY = 'iplx11-admin-logged-in'
const ADMIN_KEY = 'iplx11-current-admin'
const TOKEN_KEY = 'iplx11-admin-token'

export const isAdminLoggedIn = () => {
  const loggedIn = sessionStorage.getItem(SESSION_KEY)
  const token = sessionStorage.getItem(TOKEN_KEY)

  return loggedIn === 'true' && !!token
}

export const getCurrentAdmin = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ADMIN_KEY))
  } catch {
    return null
  }
}

export const logoutAdmin = () => {
  sessionStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(ADMIN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

export const getAdminUsers = () => []

export const registerAdmin = () => ({
  success: false,
  message: 'Admin accounts must be created by an existing administrator.'
})

export const checkAdminEmail = () => false

export const resetAdminPassword = () => false