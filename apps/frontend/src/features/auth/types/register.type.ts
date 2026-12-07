export type RegisterForm = {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
  role: 'CUSTOMER' | 'ORGANIZATION_OWNER'
}
