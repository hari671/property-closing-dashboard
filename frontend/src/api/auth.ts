import client from './client'
import type { AuthToken, User } from '../types'

export const login = async (email: string, password: string): Promise<AuthToken> => {
  const form = new URLSearchParams()
  form.append('username', email)
  form.append('password', password)
  const res = await client.post<AuthToken>('/auth/login', form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return res.data
}

export const register = async (payload: {
  email: string
  full_name: string
  password: string
  role?: string
}): Promise<AuthToken> => {
  const res = await client.post<AuthToken>('/auth/register', payload)
  return res.data
}

export const getMe = async (): Promise<User> => {
  const res = await client.get<User>('/auth/me')
  return res.data
}
