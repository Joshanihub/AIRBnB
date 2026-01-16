'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Expense } from '@/types';
import { Plus, Trash2, Calendar, Tag, DollarSign, Download, Filter } from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

export default function ExpensesPage() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const fetchExpenses = useCallback(() => adminApiService.getExpenses(), []);
  const { data: expenses, isLoading, setData } = useAdminData(fetchExpenses);

  const totalExpenses = useMemo(() => 
    expenses?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0
  , [expenses]);

  const filteredExpenses = useMemo(() => {
    if (!expenses) return [];
    return expenses.filter(exp => 
      exp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.notes?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [expenses, searchQuery]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const token = localStorage.getItem('bnb_token');
      const res = await fetch(`${API_URL}/admin/expenses`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        const newExp = await res.json();
        setData(prev => prev ? [newExp, ...prev] : [newExp]);
        setShowAddForm(false);
        setFormData({ category: '', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRequest = (exp: Expense) => {
    setSelectedExpense(exp);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedExpense) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const token = localStorage.getItem('bnb_token');
      const res = await fetch(`${API_URL}/admin/expenses/${selectedExpense.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.ok) {
        setData(prev => prev?.filter(e => e.id !== selectedExpense.id) || null);
        setIsDeleteModalOpen(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExport = () => {
    const headers = ['Date', 'Category', 'Notes', 'Amount'];
    const csvContent = [
      headers.join(','),
      ...filteredExpenses.map(e => [e.expense_date, `"${e.category}"`, `"${e.notes}"`, e.amount].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `expenses_report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const columns = [
    {
      header: 'Date',
      accessor: (item: Expense) => (
        <div className="flex items-center gap-2 text-bnb-silver text-sm">
          <Calendar className="w-4 h-4 text-bnb-accent/60" />
          {item.expense_date}
        </div>
      )
    },
    {
      header: 'Category',
      accessor: (item: Expense) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            <Tag className="w-4 h-4 text-bnb-accent" />
          </div>
          <span className="font-bold text-bnb-cream text-sm">{item.category}</span>
        </div>
      )
    },
    {
      header: 'Notes',
      accessor: (item: Expense) => (
        <p className="text-sm text-bnb-silver/60 max-w-xs truncate">{item.notes || 'No notes provided'}</p>
      )
    },
    {
      header: 'Amount',
      accessor: (item: Expense) => (
        <span className="font-bold text-red-400 text-sm">
          -${Number(item.amount).toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Expense) => (
        <button 
          onClick={() => handleDeleteRequest(item)}
          className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-500 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Business Outflows</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Track utilities, maintenance, and operational costs.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-4 border-red-500/10">
            <div>
              <p className="text-[10px] uppercase font-bold text-bnb-silver/40 tracking-widest">Total Expenses</p>
              <p className="text-xl font-bold text-red-400">-${totalExpenses.toLocaleString()}</p>
            </div>
            <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary h-14 px-8 gap-2 border-none">
            <Plus className="w-5 h-5" /> Record Expense
          </Button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddExpense} className="glass-panel p-8 rounded-[32px] border-bnb-accent/10 animate-in slide-in-from-top-4 duration-500">
          <h2 className="text-xl font-bold mb-8 text-bnb-cream">New Expense Entry</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Input label="Category" placeholder="e.g. Electricity" required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
            <Input label="Amount" type="number" placeholder="0.00" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
            <div className="md:col-span-2">
              <Input label="Description / Notes" placeholder="Additional details..." value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <Button variant="ghost" type="button" onClick={() => setShowAddForm(false)} className="text-bnb-silver">Cancel</Button>
            <Button type="submit" className="btn-primary px-10 border-none">Save Record</Button>
          </div>
        </form>
      )}

      <div className="flex justify-end gap-3">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
          <input 
            type="text" 
            placeholder="Search category..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-xl pl-12 pr-6 h-10 text-xs text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
          />
        </div>
        <Button variant="ghost" size="sm" className="h-10 gap-2 border border-white/5 bg-white/5 rounded-xl text-bnb-silver" onClick={handleExport}>
          <Download className="w-4 h-4" /> Export
        </Button>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredExpenses} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Expense"
        message="This will permanently remove this expense record from your ledger. This action cannot be undone."
        confirmText="Delete Record"
        variant="danger"
      />
    </div>
  );
}

function Search({ className }: { className?: string }) { return <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>; }
