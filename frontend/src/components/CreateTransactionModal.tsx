import { useState } from 'react'
import { X } from 'lucide-react'
import { createTransaction } from '../api/transactions'

interface Props {
  onClose: () => void
  onCreated: () => void
}

const initialForm = {
  address: '', city: '', state: '', zip_code: '', property_type: 'residential', purchase_price: '',
  buyer_name: '', buyer_email: '', buyer_phone: '',
  seller_name: '', seller_email: '', seller_phone: '',
  closing_date: '', notes: '',
}

export default function CreateTransactionModal({ onClose, onCreated }: Props) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await createTransaction({
        property: {
          address: form.address, city: form.city, state: form.state,
          zip_code: form.zip_code, property_type: form.property_type,
          purchase_price: parseFloat(form.purchase_price),
        },
        buyer_name: form.buyer_name, buyer_email: form.buyer_email, buyer_phone: form.buyer_phone,
        seller_name: form.seller_name, seller_email: form.seller_email, seller_phone: form.seller_phone,
        closing_date: form.closing_date ? new Date(form.closing_date).toISOString() : null,
        notes: form.notes,
      })
      onCreated()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create transaction.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl">
          <h2 className="text-lg font-semibold text-slate-900">New Transaction</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
          )}

          <section>
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Property</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="label">Street Address</label>
                <input className="input" required value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="142 Maple Street" />
              </div>
              <div>
                <label className="label">City</label>
                <input className="input" required value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="Austin" />
              </div>
              <div>
                <label className="label">State</label>
                <input className="input" required value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="TX" maxLength={2} />
              </div>
              <div>
                <label className="label">ZIP Code</label>
                <input className="input" required value={form.zip_code} onChange={(e) => set('zip_code', e.target.value)} placeholder="78701" />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input" value={form.property_type} onChange={(e) => set('property_type', e.target.value)}>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="condo">Condo</option>
                  <option value="land">Land</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Purchase Price ($)</label>
                <input className="input" required type="number" min="1" value={form.purchase_price} onChange={(e) => set('purchase_price', e.target.value)} placeholder="450000" />
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Buyer</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="label">Full Name</label>
                <input className="input" required value={form.buyer_name} onChange={(e) => set('buyer_name', e.target.value)} placeholder="John & Jane Doe" />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" required type="email" value={form.buyer_email} onChange={(e) => set('buyer_email', e.target.value)} placeholder="buyer@email.com" />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.buyer_phone} onChange={(e) => set('buyer_phone', e.target.value)} placeholder="512-000-0000" />
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Seller</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="label">Full Name</label>
                <input className="input" required value={form.seller_name} onChange={(e) => set('seller_name', e.target.value)} placeholder="Seller Name" />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" required type="email" value={form.seller_email} onChange={(e) => set('seller_email', e.target.value)} placeholder="seller@email.com" />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.seller_phone} onChange={(e) => set('seller_phone', e.target.value)} placeholder="512-000-0000" />
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Closing Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Target Closing Date</label>
                <input className="input" type="date" value={form.closing_date} onChange={(e) => set('closing_date', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Notes</label>
                <textarea className="input resize-none" rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Additional notes..." />
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:text-slate-900 font-medium">Cancel</button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {loading ? 'Creating...' : 'Create Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
