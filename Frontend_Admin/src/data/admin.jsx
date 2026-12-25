const adminAccount = {
  id: 'iplx11-admin-001',
  name: 'IPLX11 Admin',
  email: 'admin@iplx11.com',
  username: 'iplx11admin',
  password: 'Admin@123',
  role: 'admin',
  status: 'Active'
}

const users = JSON.parse(
  localStorage.getItem('heli7-users') || '[]'
)

const existingAdmin = users.find(
  user => user.username === adminAccount.username
)

if (!existingAdmin) {
  users.push(adminAccount)

  localStorage.setItem(
    'heli7-users',
    JSON.stringify(users)
  )
}

export default adminAccount