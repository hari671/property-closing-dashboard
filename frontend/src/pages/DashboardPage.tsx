import { useQuery } from '@tanstack/react-query'
import { FileText, DollarSign, AlertTriangle, CheckCircle, TrendingUp, Clock } from 'lucide-react'
import { getAnalytics } from '../api/analytics'
import { listTransactions } from '../api/transactions'
import StatsCard from '../components/StatsCard'
import TransactionCard from '../components/TransactionCard'
import { formatCurrency, STATUS_LABELS, STATUS_COLORS, STATUS_DOT } from '../utils/helpers'
import { useAuth } from '../hooks/useAuth'
import clsx from 'clsx'
import type { TransactionStatus } from '../types'

const STATUS_ORDER: TransactionStatus[] = ['pending', 'in_progress', 'under_review', 'approved', 'closed', 'cancelled']

export default function DashboardPage() {
  const { user } = useAuth()

  const { data: analytics } = useQuery({
    queryKey: ['analytics'],
    queryFn: getAnalytics,
  })

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => listTransactions(),
  })

  const recent = transactions.slice(0, 6)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {user?.full_name.split(' ')[0]}
        </h1>
        <p className="text-slate-500 mt-1">Here's what's happening across your closing pipeline.</p>
      </div>

      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            label="Total Transactions"
            value={analytics.total_transactions}
            sub="All time"
            icon={<FileText className="w-5 h-5" />}
            color="blue"
          />
          <StatsCard
            label="Portfolio Value"
            value={formatCurrency(analytics.total_value)}
            sub={`Avg ${formatCurrency(analytics.avg_value)}`}
            icon={<DollarSign className="w-5 h-5" />}
            color="green"
          />
          <StatsCard
            label="Overdue"
            value={analytics.overdue_count}
            sub="Past closing date"
            icon={<AlertTriangle className="w-5 h-5" />}
            color={analytics.overdue_count > 0 ? 'red' : 'slate'}
          />
          <StatsCard
            label="Closed This Month"
            value={analytics.closed_this_month}
            sub={`${analytics.pending_documents} docs pending`}
            icon={<CheckCircle className="w-5 h-5" />}
            color="green"
          />
        </div>
      )}

      {analytics && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            Pipeline Status
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {STATUS_ORDER.map((status) => (
              <div key={status} className="text-center">
                <div className={clsx('text-2xl font-bold', analytics.by_status[status] > 0 ? 'text-slate-900' : 'text-slate-300')}>
                  {analytics.by_status[status] ?? 0}
                </div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <span className={clsx('w-2 h-2 rounded-full', STATUS_DOT[status])} />
                  <span className="text-xs text-slate-500">{STATUS_LABELS[status]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            Recent Transactions
          </h2>
          <a href="/transactions" className="text-sm text-blue-600 hover:underline">View all</a>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-slate-100 rounded w-1/2 mb-4" />
                <div className="h-2 bg-slate-100 rounded mb-2" />
                <div className="h-2 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No transactions yet. Create your first one!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.map((tx) => <TransactionCard key={tx.id} tx={tx} />)}
          </div>
        )}
      </div>
    </div>
  )
}
