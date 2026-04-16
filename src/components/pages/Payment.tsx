import { useState } from 'react';
import { DollarSign, TrendingUp, Search, Eye, Download, Plus } from 'lucide-react';
import type { DataSource } from '../../App';
import { ViewPaymentModal } from '../modals/ViewPaymentModal';
import { PaymentModal } from '../modals/PaymentModal';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { useDataStore } from '../../lib/dataStore';

interface PaymentProps {
  dataSource: DataSource;
  theme: 'light' | 'dark';
}

export interface Payment {
  id: string;
  invoiceId: string;
  userId: string;
  userName: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Pending' | 'Failed';
  source: 'BSNL' | 'RMAX';
  method: string;
}

export function Payment({ dataSource, theme }: PaymentProps) {
  const isDark = theme === 'dark';
  const { payments, setPayments, syncInsert, syncDelete } = useDataStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.invoiceId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'All' || payment.status === filterStatus;
    const matchesSource = dataSource === 'All' || payment.source === dataSource;
    return matchesSearch && matchesStatus && matchesSource;
  });

  const scopedPayments = payments.filter(p => dataSource === 'All' || p.source === dataSource);
  const totalTransaction = scopedPayments.length;
  const totalProfit = scopedPayments
    .filter(p => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = scopedPayments
    .filter(p => p.status === 'Pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleAddPayment = (payment: Omit<Payment, 'id'>) => {
    const newPayment = {
      ...payment,
      id: `P${String(payments.length + 1).padStart(3, '0')}`,
    };
    setPayments([...payments, newPayment]);
    syncInsert('payments', newPayment);
    setAddModalOpen(false);
  };

  const handleDeletePayment = () => {
    if (selectedPayment) {
      setPayments(payments.filter(p => p.id !== selectedPayment.id));
      syncDelete('payments', selectedPayment.id);
      setDeleteModalOpen(false);
      setSelectedPayment(null);
    }
  };

  const handleDownloadInvoice = (payment: Payment) => {
    const content = [
      '═══════════════════════════════════════════',
      '           TELECOM SERVICES INVOICE         ',
      '═══════════════════════════════════════════',
      '',
      `Invoice ID    : ${payment.invoiceId}`,
      `Payment ID    : ${payment.id}`,
      `Date          : ${payment.date}`,
      '',
      '───────────────────────────────────────────',
      `Customer      : ${payment.userName}`,
      `Customer ID   : ${payment.userId}`,
      `Source        : ${payment.source}`,
      '───────────────────────────────────────────',
      '',
      `Amount        : ₹${payment.amount.toLocaleString()}`,
      `Method        : ${payment.method}`,
      `Status        : ${payment.status}`,
      '',
      '═══════════════════════════════════════════',
      'Thank you for using our services!',
      '═══════════════════════════════════════════',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payment.invoiceId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className={`text-3xl ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Payment Management
        </h1>
        <button
          onClick={() => setAddModalOpen(true)}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
            isDark
              ? 'bg-cyan-500 hover:bg-cyan-600 text-white'
              : 'bg-cyan-600 hover:bg-cyan-700 text-white'
          }`}
        >
          <Plus className="w-5 h-5" />
          Add Payment
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-xl border ${
          isDark
            ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl'
            : 'bg-white/80 border-gray-200 backdrop-blur-xl'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-blue-500/20">
              <TrendingUp className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <div className={`text-3xl mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {totalTransaction}
          </div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Total Transactions
          </div>
        </div>

        <div className={`p-6 rounded-xl border ${
          isDark
            ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl'
            : 'bg-white/80 border-gray-200 backdrop-blur-xl'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-green-500/20">
              <DollarSign className="w-6 h-6 text-green-400" />
            </div>
          </div>
          <div className={`text-3xl mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            ₹{totalProfit.toLocaleString()}
          </div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Total Collected
          </div>
        </div>

        <div className={`p-6 rounded-xl border ${
          isDark
            ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl'
            : 'bg-white/80 border-gray-200 backdrop-blur-xl'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-yellow-500/20">
              <DollarSign className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
          <div className={`text-3xl mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            ₹{pendingAmount.toLocaleString()}
          </div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Pending Amount
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={`p-6 rounded-xl border ${
        isDark
          ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl'
          : 'bg-white/80 border-gray-200 backdrop-blur-xl'
      }`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`} />
            <input
              type="text"
              placeholder="Search payments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                isDark
                  ? 'bg-[#0F172A] border-[#334155] text-white placeholder-gray-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
              } focus:outline-none focus:ring-2 focus:ring-cyan-500`}
            />
          </div>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`px-4 py-2 rounded-lg border ${
              isDark
                ? 'bg-[#0F172A] border-[#334155] text-white'
                : 'bg-white border-gray-300 text-gray-900'
            } focus:outline-none focus:ring-2 focus:ring-cyan-500`}
          >
            <option value="All">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className={`rounded-xl border overflow-hidden ${
        isDark
          ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl'
          : 'bg-white/80 border-gray-200 backdrop-blur-xl'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-[#334155] bg-[#1e293b]' : 'border-gray-200 bg-gray-50'}`}>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Invoice ID</th>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>User</th>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Source</th>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Amount</th>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Date</th>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Method</th>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Status</th>
                <th className={`text-left py-4 px-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
                  <td className={`py-4 px-6 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>
                    {payment.invoiceId}
                  </td>
                  <td className={`py-4 px-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {payment.userName}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      payment.source === 'BSNL'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-purple-500/20 text-purple-400'
                    }`}>
                      {payment.source}
                    </span>
                  </td>
                  <td className={`py-4 px-6 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                    ₹{payment.amount.toLocaleString()}
                  </td>
                  <td className={`py-4 px-6 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {payment.date}
                  </td>
                  <td className={`py-4 px-6 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {payment.method}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      payment.status === 'Paid'
                        ? 'bg-green-500/20 text-green-400'
                        : payment.status === 'Pending'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedPayment(payment);
                          setViewModalOpen(true);
                        }}
                        className={`p-2 rounded-lg transition-all ${
                          isDark
                            ? 'hover:bg-white/10 text-cyan-400'
                            : 'hover:bg-gray-100 text-cyan-600'
                        }`}
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownloadInvoice(payment)}
                        className={`p-2 rounded-lg transition-all ${
                          isDark
                            ? 'hover:bg-white/10 text-blue-400'
                            : 'hover:bg-gray-100 text-blue-600'
                        }`}
                        title="Download Invoice"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedPayment(payment);
                          setDeleteModalOpen(true);
                        }}
                        className={`p-2 rounded-lg transition-all ${
                          isDark
                            ? 'hover:bg-white/10 text-red-400'
                            : 'hover:bg-gray-100 text-red-600'
                        }`}
                        title="Delete"
                      >
                        <DollarSign className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={8} className={`py-12 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    No payments found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {viewModalOpen && selectedPayment && (
        <ViewPaymentModal
          payment={selectedPayment}
          theme={theme}
          onClose={() => {
            setViewModalOpen(false);
            setSelectedPayment(null);
          }}
        />
      )}

      {addModalOpen && (
        <PaymentModal
          theme={theme}
          onClose={() => setAddModalOpen(false)}
          onSave={handleAddPayment}
        />
      )}

      {deleteModalOpen && selectedPayment && (
        <DeleteConfirmModal
          title="Delete Payment"
          message={`Are you sure you want to delete payment ${selectedPayment.invoiceId}? This action cannot be undone.`}
          theme={theme}
          onConfirm={handleDeletePayment}
          onCancel={() => {
            setDeleteModalOpen(false);
            setSelectedPayment(null);
          }}
        />
      )}
    </div>
  );
}
