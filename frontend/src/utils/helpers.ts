import { format, formatDistanceToNow, isPast } from 'date-fns'
import type { TransactionStatus, DocumentStatus, MilestoneStatus } from '../types'

export const formatCurrency = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

export const formatDate = (d: string | null) =>
  d ? format(new Date(d), 'MMM d, yyyy') : '—'

export const formatRelative = (d: string) =>
  formatDistanceToNow(new Date(d), { addSuffix: true })

export const isOverdue = (d: string | null) => d ? isPast(new Date(d)) : false

export const STATUS_LABELS: Record<TransactionStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  under_review: 'Under Review',
  approved: 'Approved',
  closed: 'Closed',
  cancelled: 'Cancelled',
}

export const STATUS_COLORS: Record<TransactionStatus, string> = {
  pending: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-blue-100 text-blue-700',
  under_review: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  closed: 'bg-slate-200 text-slate-600',
  cancelled: 'bg-red-100 text-red-700',
}

export const STATUS_DOT: Record<TransactionStatus, string> = {
  pending: 'bg-slate-400',
  in_progress: 'bg-blue-500',
  under_review: 'bg-amber-500',
  approved: 'bg-green-500',
  closed: 'bg-slate-500',
  cancelled: 'bg-red-500',
}

export const DOC_STATUS_COLORS: Record<DocumentStatus, string> = {
  pending: 'bg-slate-100 text-slate-600',
  uploaded: 'bg-blue-100 text-blue-700',
  verified: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

export const MS_STATUS_COLORS: Record<MilestoneStatus, string> = {
  pending: 'text-slate-400',
  in_progress: 'text-blue-500',
  completed: 'text-green-500',
  blocked: 'text-red-500',
}

export const TRANSACTION_STATUSES: TransactionStatus[] = [
  'pending', 'in_progress', 'under_review', 'approved', 'closed', 'cancelled',
]
