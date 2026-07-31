export type Mode = 'login' | 'register'

export type AccountType = 'person' | 'organization'

export type Role = 'ADMIN' | 'ORGANIZER' | 'USER' | 'NONE'

export type PublicUser = {
  id: string
  username: string
  email: string
  name: string
  role: Role
  isVerifiedOrganization: boolean
  createdAt?: string
}

export type AuthResponse = {
  token?: string
  user: PublicUser
}

export type ErrorResponse = {
  error?: string
}

export type LoginFormValues = {
  identifier: string
  password: string
}

export type RegisterFormValues = {
  name: string
  username: string
  email: string
  password: string
  accountType: AccountType
}

export const AUTH_STORAGE_KEY = 'crowdsurf-auth'

export const emptyLoginForm: LoginFormValues = {
  identifier: '',
  password: '',
}

export const emptyRegisterForm: RegisterFormValues = {
  name: '',
  username: '',
  email: '',
  password: '',
  accountType: 'person',
}
