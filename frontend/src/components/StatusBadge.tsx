import type { TransactionStatus } from '../types'
import { STATUS_COLORS, STATUS_LABELS } from '../utils/helpers'
import clsx from 'clsx'

export default function StatusBadge({ status }: { status: TransactionStatus }) {
  return (
    <span className={clsx('px-2.5 py-1 rounded-full text-xs font-medium', STATUS_COLORS[status])}>
      {STATUS_LABELS[status]}
    </span>
  )
}
