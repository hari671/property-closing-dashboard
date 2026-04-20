import client from './client'
import type { Analytics, User } from '../types'

export const getAnalytics = async (): Promise<Analytics> => {
  const res = await client.get<Analytics>('/analytics')
  return res.data
}

export const listUsers = async (): Promise<User[]> => {
  const res = await client.get<User[]>('/users')
  return res.data
}
