import { useState } from 'react'
import { CheckCircle, Clock, Upload, XCircle, ChevronDown } from 'lucide-react'
import type { Document, DocumentStatus } from '../types'
import { DOC_STATUS_COLORS } from '../utils/helpers'
import { updateDocument } from '../api/transactions'
import clsx from 'clsx'

const STATUS_ICONS: Record<DocumentStatus, JSX.Element> = {
  pending: <Clock className="w-4 h-4 text-slate-400" />,
  uploaded: <Upload className="w-4 h-4 text-blue-500" />,
  verified: <CheckCircle className="w-4 h-4 text-green-500" />,
  rejected: <XCircle className="w-4 h-4 text-red-500" />,
}

const NEXT_STATUS: Record<DocumentStatus, DocumentStatus> = {
  pending: 'uploaded',
  uploaded: 'verified',
  verified: 'rejected',
  rejected: 'pending',
}

interface Props {
  documents: Document[]
  txId: number
  canEdit: boolean
  onUpdate: (doc: Document) => void
}

export default function DocumentChecklist({ documents, txId, canEdit, onUpdate }: Props) {
  const [updating, setUpdating] = useState<number | null>(null)

  const verified = documents.filter((d) => d.status === 'verified').length
  const total = documents.length
  const pct = total ? Math.round((verified / total) * 100) : 0

  const handleStatusChange = async (doc: Document, newStatus: DocumentStatus) => {
    if (!canEdit) return
    setUpdating(doc.id)
    try {
      const updated = await updateDocument(txId, doc.id, { status: newStatus })
      onUpdate(updated)
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200">
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-slate-900">Document Checklist</h3>
          <span className="text-sm font-medium text-slate-600">{verified}/{total} verified</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-slate-400 mt-1">{pct}% complete</p>
      </div>

      <div className="divide-y divide-slate-50">
        {documents.map((doc) => (
          <div key={doc.id} className="px-5 py-3 flex items-center gap-3">
            {STATUS_ICONS[doc.status as DocumentStatus]}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{doc.name}</p>
              <p className="text-xs text-slate-400 capitalize">{doc.document_type} {doc.required ? '' : '· optional'}</p>
            </div>
            {canEdit ? (
              <div className="relative">
                <select
                  value={doc.status}
                  onChange={(e) => handleStatusChange(doc, e.target.value as DocumentStatus)}
                  disabled={updating === doc.id}
                  className={clsx(
                    'text-xs px-2.5 py-1 rounded-full font-medium appearance-none cursor-pointer pr-6 border-0 outline-none',
                    DOC_STATUS_COLORS[doc.status as DocumentStatus]
                  )}
                >
                  <option value="pending">Pending</option>
                  <option value="uploaded">Uploaded</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
                <ChevronDown className="w-3 h-3 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
              </div>
            ) : (
              <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', DOC_STATUS_COLORS[doc.status as DocumentStatus])}>
                {doc.status}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
