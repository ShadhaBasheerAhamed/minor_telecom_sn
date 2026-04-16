import { useState } from 'react';
import { X } from 'lucide-react';
import type { Payment } from '../pages/Payment';

interface PaymentModalProps {
  theme: 'light' | 'dark';
  onClose: () => void;
  onSave: (payment: Omit<Payment, 'id'>) => void;
}

export function PaymentModal({ theme, onClose, onSave }: PaymentModalProps) {
  const isDark = theme === 'dark';

  const [form, setForm] = useState({
    invoiceId: '',
    userId: '',
    userName: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Paid' as Payment['status'],
    source: 'BSNL' as Payment['source'],
    method: 'UPI',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.invoiceId || !form.userName || !form.amount) return;
    onSave({
      ...form,
      amount: parseFloat(form.amount),
    });
  };

  const inputClass = `w-full px-4 py-2 rounded-lg border ${
    isDark
      ? 'bg-[#0F172A] border-[#334155] text-white placeholder-gray-500'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
  } focus:outline-none focus:ring-2 focus:ring-cyan-500`;

  const labelClass = `block text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full max-w-xl rounded-2xl border p-8 shadow-2xl ${
          isDark
            ? 'bg-[#1e293b] border-[#334155]'
            : 'bg-white border-gray-200'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Add Payment
          </h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-all ${
              isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Invoice ID *</label>
              <input
                className={inputClass}
                placeholder="INV-006"
                value={form.invoiceId}
                onChange={e => setForm({ ...form, invoiceId: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Customer ID</label>
              <input
                className={inputClass}
                placeholder="C001"
                value={form.userId}
                onChange={e => setForm({ ...form, userId: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Customer Name *</label>
            <input
              className={inputClass}
              placeholder="Full name"
              value={form.userName}
              onChange={e => setForm({ ...form, userName: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Amount (₹) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                placeholder="5000"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Date</label>
              <input
                type="date"
                className={inputClass}
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Payment Method</label>
              <select
                className={inputClass}
                value={form.method}
                onChange={e => setForm({ ...form, method: e.target.value })}
              >
                <option>UPI</option>
                <option>Card</option>
                <option>Net Banking</option>
                <option>Cash</option>
                <option>Cheque</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Source</label>
              <select
                className={inputClass}
                value={form.source}
                onChange={e => setForm({ ...form, source: e.target.value as Payment['source'] })}
              >
                <option value="BSNL">BSNL</option>
                <option value="RMAX">RMAX</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select
                className={inputClass}
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as Payment['status'] })}
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-3 rounded-lg border transition-all ${
                isDark
                  ? 'border-[#334155] text-gray-400 hover:bg-white/5'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white transition-all"
            >
              Add Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
