import type { ActivityLog } from '../types'
import { formatRelative } from '../utils/helpers'

const ACTION_COLORS: Record<string, string> = {
  transaction_created: 'bg-green-500',
  transaction_updated: 'bg-blue-500',
  document_added: 'bg-purple-500',
  document_updated: 'bg-amber-500',
  milestone_added: 'bg-cyan-500',
  milestone_updated: 'bg-indigo-500',
}

interface Props {
  logs: ActivityLog[]
}

export default function ActivityFeed({ logs }: Props) {
  if (logs.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-slate-400 text-sm">
        No activity yet.
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200">
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="font-semibold text-slate-900">Activity Log</h3>
      </div>
      <div className="divide-y divide-slate-50 max-h-96 overflow-y-auto">
        {logs.map((log) => (
          <div key={log.id} className="px-5 py-3 flex items-start gap-3">
            <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${ACTION_COLORS[log.action] ?? 'bg-slate-400'}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-700">{log.details || log.action.replace(/_/g, ' ')}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-slate-400">{log.user.full_name}</span>
                <span className="text-slate-300">·</span>
                <span className="text-xs text-slate-400">{formatRelative(log.created_at)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
