import { CheckCircle2, Circle, Loader, AlertCircle } from 'lucide-react'
import type { Milestone, MilestoneStatus } from '../types'
import { updateMilestone } from '../api/transactions'
import { useState } from 'react'
import clsx from 'clsx'
import { formatDate } from '../utils/helpers'

const MS_ICONS: Record<MilestoneStatus, JSX.Element> = {
  pending: <Circle className="w-5 h-5 text-slate-300" />,
  in_progress: <Loader className="w-5 h-5 text-blue-500 animate-spin" />,
  completed: <CheckCircle2 className="w-5 h-5 text-green-500" />,
  blocked: <AlertCircle className="w-5 h-5 text-red-500" />,
}

interface Props {
  milestones: Milestone[]
  txId: number
  canEdit: boolean
  onUpdate: (ms: Milestone) => void
}

export default function MilestoneTracker({ milestones, txId, canEdit, onUpdate }: Props) {
  const [updating, setUpdating] = useState<number | null>(null)

  const completed = milestones.filter((m) => m.status === 'completed').length

  const handleStatusChange = async (ms: Milestone, newStatus: MilestoneStatus) => {
    if (!canEdit) return
    setUpdating(ms.id)
    try {
      const updated = await updateMilestone(txId, ms.id, { status: newStatus })
      onUpdate(updated)
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">Milestones</h3>
        <span className="text-sm text-slate-500">{completed}/{milestones.length} complete</span>
      </div>
      <div className="px-5 py-4 space-y-1">
        {milestones.map((ms, idx) => (
          <div key={ms.id} className="flex items-start gap-3 py-2">
            <div className="flex flex-col items-center">
              <div className="mt-0.5">{MS_ICONS[ms.status as MilestoneStatus]}</div>
              {idx < milestones.length - 1 && (
                <div className={clsx('w-0.5 h-6 mt-1', ms.status === 'completed' ? 'bg-green-300' : 'bg-slate-200')} />
              )}
            </div>
            <div className="flex-1 min-w-0 pb-2">
              <div className="flex items-center justify-between gap-2">
                <p className={clsx('text-sm font-medium', ms.status === 'completed' ? 'text-slate-500 line-through' : 'text-slate-800')}>
                  {ms.title}
                </p>
                {canEdit && (
                  <select
                    value={ms.status}
                    onChange={(e) => handleStatusChange(ms, e.target.value as MilestoneStatus)}
                    disabled={updating === ms.id}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="blocked">Blocked</option>
                  </select>
                )}
              </div>
              {ms.completed_at && (
                <p className="text-xs text-slate-400 mt-0.5">Completed {formatDate(ms.completed_at)}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
