export type UserRole = 'admin' | 'processor' | 'viewer'

export interface User {
  id: number
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface Property {
  id: number
  address: string
  city: string
  state: string
  zip_code: string
  property_type: string
  purchase_price: number
  created_at: string
}

export type TransactionStatus =
  | 'pending'
  | 'in_progress'
  | 'under_review'
  | 'approved'
  | 'closed'
  | 'cancelled'

export type DocumentStatus = 'pending' | 'uploaded' | 'verified' | 'rejected'
export type MilestoneStatus = 'pending' | 'in_progress' | 'completed' | 'blocked'

export interface Document {
  id: number
  transaction_id: number
  name: string
  document_type: string
  status: DocumentStatus
  required: boolean
  notes: string
  created_at: string
  updated_at: string
}

export interface Milestone {
  id: number
  transaction_id: number
  title: string
  description: string
  status: MilestoneStatus
  due_date: string | null
  completed_at: string | null
  order_index: number
  created_at: string
}

export interface RiskFlag {
  id: number
  transaction_id: number
  flag_type: string
  severity: 'low' | 'medium' | 'high'
  description: string
  resolved: boolean
  created_at: string
}

export interface ActivityLog {
  id: number
  transaction_id: number | null
  user_id: number
  action: string
  entity_type: string | null
  entity_id: number | null
  details: string
  created_at: string
  user: User
}

export interface Transaction {
  id: number
  transaction_number: string
  property: Property
  buyer_name: string
  buyer_email: string
  buyer_phone: string
  seller_name: string
  seller_email: string
  seller_phone: string
  status: TransactionStatus
  assigned_to_id: number | null
  assigned_to_user: User | null
  closing_date: string | null
  notes: string
  created_at: string
  updated_at: string
  documents: Document[]
  milestones: Milestone[]
  risk_flags: RiskFlag[]
}

export interface TransactionSummary {
  id: number
  transaction_number: string
  property: Property
  buyer_name: string
  seller_name: string
  status: TransactionStatus
  assigned_to_user: User | null
  closing_date: string | null
  created_at: string
  updated_at: string
  doc_completion: number
  milestone_completion: number
}

export interface Analytics {
  total_transactions: number
  by_status: Record<TransactionStatus, number>
  total_value: number
  avg_value: number
  overdue_count: number
  closed_this_month: number
  pending_documents: number
  active_risk_flags: number
}

export interface AuthToken {
  access_token: string
  token_type: string
  user: User
}
