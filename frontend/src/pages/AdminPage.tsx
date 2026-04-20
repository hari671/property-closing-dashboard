import { useQuery } from '@tanstack/react-query'
import { BarChart3, DollarSign, FileText, AlertTriangle, CheckCircle, Users, TrendingUp, Clock } from 'lucide-react'
import { getAnalytics, listUsers } from '../api/analytics'
import StatsCard from '../components/StatsCard'
import { formatCurrency, STATUS_LABELS, STATUS_COLORS, TRANSACTION_STATUSES } from '../utils/helpers'
import { useAuth } from '../hooks/useAuth'
import { Navigate } from 'react-router-dom'
import clsx from 'clsx'

export default function AdminPage() {
  const { user } = useAuth()
  if (user?.role === 'viewer') return <Navigate to="/dashboard" />

  const { data: analytics, isLoading: loadingAnalytics } = useQuery({
    queryKey: ['analytics'],
    queryFn: getAnalytics,
  })

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: listUsers,
  })

  if (loadingAnalytics) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    )
  }

  const maxStatusCount = analytics ? Math.max(...Object.values(analytics.by_status)) : 1

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          Analytics
        </h1>
        <p className="text-slate-500 mt-1">Portfolio overview and team metrics</p>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard label="Total Transactions" value={analytics.total_transactions} icon={<FileText className="w-5 h-5" />} color="blue" />
            <StatsCard label="Portfolio Value" value={formatCurrency(analytics.total_value)} sub={`Avg ${formatCurrency(analytics.avg_value)}`} icon={<DollarSign className="w-5 h-5" />} color="green" />
            <StatsCard label="Overdue" value={analytics.overdue_count} icon={<AlertTriangle className="w-5 h-5" />} color={analytics.overdue_count > 0 ? 'red' : 'slate'} />
            <StatsCard label="Closed This Month" value={analytics.closed_this_month} icon={<CheckCircle className="w-5 h-5" />} color="green" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Transaction Status Breakdown
              </h2>
              <div className="space-y-3">
                {TRANSACTION_STATUSES.map((status) => {
                  const count = analytics.by_status[status] ?? 0
                  const pct = maxStatusCount > 0 ? (count / maxStatusCount) * 100 : 0
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', STATUS_COLORS[status])}>
                          {STATUS_LABELS[status]}
                        </span>
                        <span className="font-semibold text-slate-700">{count}</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Operational Health
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-800">Pending Documents</p>
                    <p className="text-xs text-slate-500 mt-0.5">Required docs awaiting upload</p>
                  </div>
                  <span className={clsx('text-2xl font-bold', analytics.pending_documents > 0 ? 'text-amber-600' : 'text-green-600')}>
                    {analytics.pending_documents}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-800">Active Risk Flags</p>
                    <p className="text-xs text-slate-500 mt-0.5">Unresolved risk items</p>
                  </div>
                  <span className={clsx('text-2xl font-bold', analytics.active_risk_flags > 0 ? 'text-red-600' : 'text-green-600')}>
                    {analytics.active_risk_flags}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-800">Overdue Transactions</p>
                    <p className="text-xs text-slate-500 mt-0.5">Past target closing date</p>
                  </div>
                  <span className={clsx('text-2xl font-bold', analytics.overdue_count > 0 ? 'text-red-600' : 'text-green-600')}>
                    {analytics.overdue_count}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          Team Members
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-200">
                <th className="pb-3 font-medium text-slate-500">Name</th>
                <th className="pb-3 font-medium text-slate-500">Email</th>
                <th className="pb-3 font-medium text-slate-500">Role</th>
                <th className="pb-3 font-medium text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                        {u.full_name[0]}
                      </div>
                      <span className="font-medium text-slate-800">{u.full_name}</span>
                    </div>
                  </td>
                  <td className="py-3 text-slate-500">{u.email}</td>
                  <td className="py-3">
                    <span className={clsx(
                      'px-2 py-0.5 rounded-full text-xs font-medium capitalize',
                      u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      u.role === 'processor' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-600'
                    )}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600')}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
