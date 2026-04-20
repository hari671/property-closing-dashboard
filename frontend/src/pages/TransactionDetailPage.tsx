import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, MapPin, Calendar, Phone, Mail, User, Building,
  Edit, Save, X, Trash2, AlertTriangle
} from 'lucide-react'
import { getTransaction, updateTransaction, deleteTransaction, getActivity } from '../api/transactions'
import DocumentChecklist from '../components/DocumentChecklist'
import MilestoneTracker from '../components/MilestoneTracker'
import ActivityFeed from '../components/ActivityFeed'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { formatCurrency, formatDate, isOverdue, TRANSACTION_STATUSES, STATUS_LABELS } from '../utils/helpers'
import type { Document, Milestone, TransactionStatus } from '../types'

export default function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const txId = parseInt(id!)

  const { data: tx, isLoading, refetch } = useQuery({
    queryKey: ['transaction', txId],
    queryFn: () => getTransaction(txId),
  })

  const { data: activity = [] } = useQuery({
    queryKey: ['activity', txId],
    queryFn: () => getActivity(txId),
    refetchInterval: 30000,
  })

  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState<{ status: TransactionStatus; notes: string; closing_date: string }>({
    status: 'pending', notes: '', closing_date: '',
  })
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const canEdit = user?.role !== 'viewer'
  const isAdmin = user?.role === 'admin'

  const startEditing = () => {
    if (!tx) return
    setEditForm({
      status: tx.status,
      notes: tx.notes,
      closing_date: tx.closing_date ? tx.closing_date.substring(0, 10) : '',
    })
    setEditing(true)
  }

  const handleSave = async () => {
    if (!tx) return
    setSaving(true)
    try {
      await updateTransaction(tx.id, {
        status: editForm.status,
        notes: editForm.notes,
        closing_date: editForm.closing_date ? new Date(editForm.closing_date).toISOString() : null,
      })
      await refetch()
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['activity', txId] })
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!tx) return
    await deleteTransaction(tx.id)
    queryClient.invalidateQueries({ queryKey: ['transactions'] })
    navigate('/transactions')
  }

  const handleDocUpdate = (doc: Document) => {
    queryClient.setQueryData(['transaction', txId], (old: any) => ({
      ...old,
      documents: old.documents.map((d: Document) => d.id === doc.id ? doc : d),
    }))
    queryClient.invalidateQueries({ queryKey: ['activity', txId] })
  }

  const handleMsUpdate = (ms: Milestone) => {
    queryClient.setQueryData(['transaction', txId], (old: any) => ({
      ...old,
      milestones: old.milestones.map((m: Milestone) => m.id === ms.id ? ms : m),
    }))
    queryClient.invalidateQueries({ queryKey: ['activity', txId] })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (!tx) return (
    <div className="text-center py-20 text-slate-500">Transaction not found.</div>
  )

  const overdue = isOverdue(tx.closing_date) && !['closed', 'cancelled'].includes(tx.status)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-slate-900">{tx.property.address}</h1>
            <StatusBadge status={tx.status} />
            {overdue && (
              <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">
                <AlertTriangle className="w-3 h-3" /> Overdue
              </span>
            )}
          </div>
          <p className="text-slate-500 text-sm mt-0.5 font-mono">{tx.transaction_number}</p>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && !editing && (
            <button onClick={startEditing} className="flex items-center gap-2 px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors">
              <Edit className="w-4 h-4" /> Edit
            </button>
          )}
          {editing && (
            <>
              <button onClick={() => setEditing(false)} className="p-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50">
                <X className="w-4 h-4" />
              </button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
              </button>
            </>
          )}
          {isAdmin && !confirmDelete && (
            <button onClick={() => setConfirmDelete(true)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          {confirmDelete && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5">
              <span className="text-xs text-red-700 font-medium">Delete?</span>
              <button onClick={handleDelete} className="text-xs bg-red-600 text-white px-2 py-0.5 rounded font-medium hover:bg-red-700">Yes</button>
              <button onClick={() => setConfirmDelete(false)} className="text-xs text-red-600 hover:underline">No</button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Property</p>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-800">{tx.property.address}</p>
                  <p className="text-sm text-slate-500">{tx.property.city}, {tx.property.state} {tx.property.zip_code}</p>
                  <p className="text-xs text-slate-400 capitalize">{tx.property.property_type}</p>
                </div>
              </div>
              <p className="text-xl font-bold text-slate-900 mt-3">{formatCurrency(tx.property.purchase_price)}</p>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Closing Date</p>
              {editing ? (
                <input
                  type="date"
                  value={editForm.closing_date}
                  onChange={(e) => setEditForm({ ...editForm, closing_date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className={`text-sm font-medium ${overdue ? 'text-red-600' : 'text-slate-700'}`}>
                    {formatDate(tx.closing_date)}
                  </span>
                </div>
              )}
            </div>

            {editing && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Status</p>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value as TransactionStatus })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  {TRANSACTION_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <User className="w-3 h-3" /> Buyer
                </p>
                <p className="text-sm font-medium text-slate-800">{tx.buyer_name}</p>
                <a href={`mailto:${tx.buyer_email}`} className="text-xs text-blue-600 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3" />{tx.buyer_email}
                </a>
                {tx.buyer_phone && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" />{tx.buyer_phone}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <Building className="w-3 h-3" /> Seller
                </p>
                <p className="text-sm font-medium text-slate-800">{tx.seller_name}</p>
                <a href={`mailto:${tx.seller_email}`} className="text-xs text-blue-600 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3" />{tx.seller_email}
                </a>
                {tx.seller_phone && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" />{tx.seller_phone}
                  </p>
                )}
              </div>
            </div>

            {tx.assigned_to_user && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Assigned To</p>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                    {tx.assigned_to_user.full_name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{tx.assigned_to_user.full_name}</p>
                    <p className="text-xs text-slate-400 capitalize">{tx.assigned_to_user.role}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Notes</p>
              {editing ? (
                <textarea
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              ) : (
                <p className="text-sm text-slate-600">{tx.notes || '—'}</p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <MilestoneTracker
            milestones={tx.milestones}
            txId={tx.id}
            canEdit={canEdit}
            onUpdate={handleMsUpdate}
          />
          <DocumentChecklist
            documents={tx.documents}
            txId={tx.id}
            canEdit={canEdit}
            onUpdate={handleDocUpdate}
          />
          <ActivityFeed logs={activity} />
        </div>
      </div>
    </div>
  )
}
