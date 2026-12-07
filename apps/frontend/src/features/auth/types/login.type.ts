export type LoginForm = {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  user: {
    id: string
    firstName: string
    lastName: string
    role: 'CUSTOMER' | 'ORGANIZATION_OWNER' | 'ADMIN'
  }
}
