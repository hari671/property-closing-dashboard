import { useNavigate } from 'react-router-dom'
import { MapPin, Calendar, User, AlertTriangle } from 'lucide-react'
import type { TransactionSummary } from '../types'
import { formatCurrency, formatDate, isOverdue, STATUS_COLORS, STATUS_LABELS } from '../utils/helpers'
import clsx from 'clsx'

interface Props {
  tx: TransactionSummary
}

export default function TransactionCard({ tx }: Props) {
  const navigate = useNavigate()
  const overdue = isOverdue(tx.closing_date) && !['closed', 'cancelled'].includes(tx.status)

  return (
    <div
      onClick={() => navigate(`/transactions/${tx.id}`)}
      className="bg-white border border-slate-200 rounded-xl p-5 cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-400 font-mono mb-1">{tx.transaction_number}</p>
          <h3 className="font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
            {tx.property.address}
          </h3>
          <div className="flex items-center gap-1 text-slate-500 text-sm mt-0.5">
            <MapPin className="w-3 h-3" />
            {tx.property.city}, {tx.property.state}
          </div>
        </div>
        <span className={clsx('px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap', STATUS_COLORS[tx.status])}>
          {STATUS_LABELS[tx.status]}
        </span>
      </div>

      <div className="text-sm font-bold text-slate-900 mb-3">
        {formatCurrency(tx.property.purchase_price)}
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 mb-4">
        <div className="flex items-center gap-1">
          <User className="w-3 h-3" />
          <span className="truncate">{tx.buyer_name}</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span className={clsx(overdue && 'text-red-500 font-medium')}>
            {formatDate(tx.closing_date)}
          </span>
          {overdue && <AlertTriangle className="w-3 h-3 text-red-500" />}
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Documents</span>
            <span>{tx.doc_completion.toFixed(0)}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${tx.doc_completion}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Milestones</span>
            <span>{tx.milestone_completion.toFixed(0)}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${tx.milestone_completion}%` }}
            />
          </div>
        </div>
      </div>

      {tx.assigned_to_user && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
            {tx.assigned_to_user.full_name[0]}
          </div>
          <span className="text-xs text-slate-500">{tx.assigned_to_user.full_name}</span>
        </div>
      )}
    </div>
  )
}
