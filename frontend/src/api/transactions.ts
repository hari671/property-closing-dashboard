import client from './client'
import type { Transaction, TransactionSummary, ActivityLog, Document, Milestone } from '../types'

export const listTransactions = async (params?: {
  search?: string
  status?: string
  assigned_to_id?: number
}): Promise<TransactionSummary[]> => {
  const res = await client.get<TransactionSummary[]>('/transactions', { params })
  return res.data
}

export const getTransaction = async (id: number): Promise<Transaction> => {
  const res = await client.get<Transaction>(`/transactions/${id}`)
  return res.data
}

export const createTransaction = async (data: unknown): Promise<Transaction> => {
  const res = await client.post<Transaction>('/transactions', data)
  return res.data
}

export const updateTransaction = async (id: number, data: unknown): Promise<Transaction> => {
  const res = await client.patch<Transaction>(`/transactions/${id}`, data)
  return res.data
}

export const deleteTransaction = async (id: number): Promise<void> => {
  await client.delete(`/transactions/${id}`)
}

export const getActivity = async (id: number): Promise<ActivityLog[]> => {
  const res = await client.get<ActivityLog[]>(`/transactions/${id}/activity`)
  return res.data
}

export const listDocuments = async (txId: number): Promise<Document[]> => {
  const res = await client.get<Document[]>(`/transactions/${txId}/documents`)
  return res.data
}

export const updateDocument = async (
  txId: number,
  docId: number,
  data: { status?: string; notes?: string }
): Promise<Document> => {
  const res = await client.patch<Document>(`/transactions/${txId}/documents/${docId}`, data)
  return res.data
}

export const listMilestones = async (txId: number): Promise<Milestone[]> => {
  const res = await client.get<Milestone[]>(`/transactions/${txId}/milestones`)
  return res.data
}

export const updateMilestone = async (
  txId: number,
  msId: number,
  data: { status?: string; title?: string; description?: string }
): Promise<Milestone> => {
  const res = await client.patch<Milestone>(`/transactions/${txId}/milestones/${msId}`, data)
  return res.data
}
