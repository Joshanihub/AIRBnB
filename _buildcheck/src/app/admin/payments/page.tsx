'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Payment } from '@/types';
import { Button } from '@/components/ui/Button';
import { CheckCircle2, MoreVertical, Search, Filter, Download, Zap, XCircle, Eye, EyeOff, Mail, AlertTriangle, FileText } from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { clsx } from 'clsx';

export default function PaymentsManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [hideAmounts, setHideAmounts] = useState(true);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);

  const fetchPayments = useCallback(() => adminApiService.getHostPayments(), []);
  const { data: payments, isLoading, setData } = useAdminData(fetchPayments);

  const filteredPayments = useMemo(() => {
    if (!payments) return [];
    return payments.filter(payment => {
      const userName = payment.user_name || payment.Booking?.users?.name || 'N/A';
      const matchesSearch =
        userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        payment.mpesa_transaction_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        payment.booking_id.toString().includes(searchQuery);

      const matchesStatus = filterStatus === 'all' || payment.status.toLowerCase() === filterStatus.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [payments, searchQuery, filterStatus]);

  const paymentStats = useMemo(() => {
    if (!payments || payments.length === 0) {
      return {
        successRate: 0,
        pendingClearances: 0,
        avgProcessingTime: 0
      };
    }

    const totalPayments = payments.length;
    const paidPayments = payments.filter(p => p.status.toLowerCase() === 'paid' || p.status.toLowerCase() === 'completed');
    const successRate = totalPayments > 0 ? Math.round((paidPayments.length / totalPayments) * 100 * 10) / 10 : 0;

    const pendingPayments = payments.filter(p => p.status.toLowerCase() === 'pending');
    const pendingClearances = pendingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    // Calculate average processing time for paid/completed payments
    const paidWithTimes = paidPayments.filter(p => p.paid_at && p.created_at);
    const processingTimes = paidWithTimes.map(p => {
      const created = new Date(p.created_at as string);
      const paid = new Date(p.paid_at as string);
      return paid.getTime() - created.getTime();
    });
    const avgProcessingTime = processingTimes.length > 0
      ? Math.round(processingTimes.reduce((sum, time) => sum + time, 0) / processingTimes.length / 1000)
      : 0;

    return {
      successRate,
      pendingClearances,
      avgProcessingTime
    };
  }, [payments]);

  const handleConfirm = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsConfirmModalOpen(true);
  };

  const confirmPayment = async () => {
    if (!selectedPayment) return;
    try {
      // In a real app: await adminApiService.confirmPayment(selectedPayment.id);
      setData(prev => prev ? 
        prev.map(p => p.id === selectedPayment.id ? { ...p, status: 'paid' } : p)
      : null);
      setIsConfirmModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAction = (type: string, payment: Payment) => {
    alert(`${type} for transaction ${payment.mpesa_transaction_id || payment.id}`);
    setActiveMenu(null);
  };

  const handleExport = () => {
    const headers = ['ID', 'Booking ID', 'Transaction ID', 'Client', 'Amount', 'Status', 'Date'];
    const csvContent = [
      headers.join(','),
      ...filteredPayments.map(p => [
        p.id, 
        p.booking_id,
        p.mpesa_transaction_id,
        `"${p.user_name}"`, 
        p.amount, 
        p.status, 
        p.paid_at
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `payments_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      header: 'Transaction ID',
      accessor: (item: Payment) => (
        <code className="text-[11px] bg-bnb-accent/5 px-2.5 py-1.5 rounded-lg text-bnb-accent border border-bnb-accent/10 font-mono font-bold tracking-wider">
          {item.mpesa_transaction_id || 'PENDING'}
        </code>
      )
    },
    {
      header: 'Client',
      accessor: (item: Payment) => {
        const userName = item.user_name || item.Booking?.users?.name || 'N/A';
        return (
          <span className="font-bold text-bnb-cream text-sm">{userName}</span>
        );
      }
    },
    {
      header: 'Amount',
      accessor: (item: Payment) => (
        <span className={clsx("font-bold text-bnb-cream text-sm tracking-tight transition-all", hideAmounts && "blur-md select-none")}>
          ${item.amount?.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Date',
      accessor: (item: Payment) => (
        <span className="text-xs text-bnb-silver/40 font-medium">
          {item.paid_at ? new Date(item.paid_at).toLocaleDateString() : '—'}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: (item: Payment) => {
        const variants: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
          'paid': 'success',
          'completed': 'success',
          'pending': 'warning',
          'failed': 'error',
          'refunded': 'neutral',
          'partially_refunded': 'neutral'
        };
        return <Badge variant={variants[item.status.toLowerCase()] || 'neutral'}>{item.status}</Badge>;
      }
    },
    {
      header: 'Actions',
      accessor: (item: Payment) => (
        <div className="flex items-center gap-2 relative">
          {item.status.toLowerCase() === 'pending' && (
            <button 
              onClick={() => handleConfirm(item)}
              className="h-9 px-4 flex items-center justify-center gap-2 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500 hover:text-white text-xs font-bold transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
            </button>
          )}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(activeMenu === item.id ? null : item.id)}
              className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {activeMenu === item.id && (
              <div className="absolute right-0 top-full mt-2 w-48 glass-panel rounded-2xl overflow-hidden border-white/10 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200">
                <button onClick={() => handleAction('Send Receipt', item)} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all">
                  <Mail className="w-4 h-4" /> Send Receipt
                </button>
                <button onClick={() => handleAction('Generate PDF', item)} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all border-t border-white/5">
                  <FileText className="w-4 h-4" /> Export PDF
                </button>
                <button onClick={() => handleAction('Flag Transaction', item)} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-400 hover:bg-red-500/10 transition-all border-t border-white/5">
                  <AlertTriangle className="w-4 h-4" /> Flag Fraud
                </button>
              </div>
            )}
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Financial Ledger</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Real-time tracking of all transactions and automated payouts.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search payments..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 w-64 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
            />
          </div>
          <button
            onClick={() => setHideAmounts(!hideAmounts)}
            className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 text-bnb-silver transition-all"
            title={hideAmounts ? "Show Amounts" : "Hide Amounts"}
          >
            {hideAmounts ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-2xl px-4 h-12 text-sm text-bnb-silver outline-none focus:ring-1 focus:ring-bnb-accent/50 transition-all"
          >
            <option value="all" className="bg-bnb-dark">All Status</option>
            <option value="pending" className="bg-bnb-dark">Pending</option>
            <option value="paid" className="bg-bnb-dark">Paid</option>
            <option value="failed" className="bg-bnb-dark">Failed</option>
          </select>
          <Button variant="ghost" size="md" className="gap-2 h-12 border border-white/5 bg-white/5 rounded-2xl hover:bg-white/10" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border-white/5">
          <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Success Rate</p>
          <div className="flex items-end justify-between">
            <p className="text-2xl font-bold text-bnb-cream">{paymentStats.successRate}%</p>
            <Zap className="w-5 h-5 text-bnb-accent animate-pulse" />
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl border-white/5">
          <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Pending Clearances</p>
          <p className={clsx("text-2xl font-bold text-bnb-accent transition-all", hideAmounts && "blur-md")}>${paymentStats.pendingClearances.toLocaleString()}</p>
        </div>
        <div className="glass-panel p-6 rounded-3xl border-white/5">
          <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Avg. Processing Time</p>
          <p className="text-2xl font-bold text-bnb-cream">{paymentStats.avgProcessingTime}s</p>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredPayments} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={confirmPayment}
        title="Confirm Payment"
        message="Manual confirmation will mark this transaction as 'Paid'. Are you sure?"
        confirmText="Confirm"
        variant="primary"
      />
    </div>
  );
}
