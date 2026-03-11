'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Expense } from '@/types';
import { Plus, Trash2, Calendar, Tag, DollarSign, Download, Filter, Search, ChevronDown, X } from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { clsx } from 'clsx';

export default function ExpensesPage() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [displaySearch, setDisplaySearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

  // Filters
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterTimeframe, setFilterTimeframe] = useState('all'); // all, monthly, yearly
  const [filterSort, setFilterSort] = useState('newest'); // newest, oldest, amount_high, amount_low

  // Form State
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  // #region agent log
  fetch('http://127.0.0.1:7393/ingest/4dd6fa1e-477c-4eb9-9569-ff63dbe5b72c', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Debug-Session-Id': '6b68a9',
    },
    body: JSON.stringify({
      sessionId: '6b68a9',
      runId: 'initial',
      hypothesisId: 'H2',
      location: 'src/app/admin/expenses/page.tsx:27',
      message: 'ExpensesPage render',
      data: {},
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion agent log

  const fetchExpenses = useCallback(() => adminApiService.getExpenses(), []);
  const { data: expenses, isLoading, setData } = useAdminData(fetchExpenses);
  const { data: predefinedCategories } = useAdminData(() => adminApiService.getExpenseCategories());

  const categories = useMemo(() => {
    if (!expenses) return [];
    const cats = expenses.map(e => e.category);
    return Array.from(new Set(cats));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    if (!expenses) return [];
    let filtered = expenses.filter(exp => {
      const matchesSearch =
        exp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.notes?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = filterCategory === 'all' || exp.category === filterCategory;

      const expDate = new Date(exp.expense_date);
      const now = new Date();
      let matchesTime = true;
      if (filterTimeframe === 'monthly') {
        matchesTime = expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
      } else if (filterTimeframe === 'yearly') {
        matchesTime = expDate.getFullYear() === now.getFullYear();
      }

      return matchesSearch && matchesCategory && matchesTime;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (filterSort === 'newest') return new Date(b.expense_date).getTime() - new Date(a.expense_date).getTime();
      if (filterSort === 'oldest') return new Date(a.expense_date).getTime() - new Date(b.expense_date).getTime();
      if (filterSort === 'amount_high') return Number(b.amount) - Number(a.amount);
      if (filterSort === 'amount_low') return Number(a.amount) - Number(b.amount);
      return 0;
    });

    return filtered;
  }, [expenses, searchQuery, filterCategory, filterTimeframe, filterSort]);

  const totalExpenses = useMemo(() =>
    filteredExpenses.reduce((acc, curr) => acc + Number(curr.amount), 0)
  , [filteredExpenses]);

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') setSearchQuery(displaySearch);
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const expenseData = {
        ...formData,
        amount: parseFloat(formData.amount) || 0
      };
      const newExp = await adminApiService.createExpense(expenseData);
      setData(prev => prev ? [newExp, ...prev] : [newExp]);
      setShowAddForm(false);
      setFormData({ category: '', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' });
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
      await adminApiService.deleteExpense(selectedExpense.id);
      setData(prev => prev?.filter(e => e.id !== selectedExpense.id) || null);
      setIsDeleteModalOpen(false);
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
        <Badge variant="neutral" className="bg-white/5 text-bnb-accent border-none">
          {item.category}
        </Badge>
      )
    },
    {
      header: 'Notes / Description',
      accessor: (item: Expense) => (
        <p className="text-sm text-bnb-silver/60 max-w-xs truncate">{item.notes || 'No description'}</p>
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
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">Business Outflows</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Real-time ledger and expense tracking.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-4 border-red-500/10">
            <div>
              <p className="text-[10px] uppercase font-bold text-bnb-silver/40 tracking-widest">Effective Balance</p>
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
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-bnb-cream">New Expense Entry</h2>
            <button onClick={() => setShowAddForm(false)} className="text-bnb-silver/40 hover:text-bnb-cream"><X size={20}/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Category</label>
              <select
                required
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-bnb-cream outline-none focus:ring-1 focus:ring-bnb-accent/50"
              >
                <option value="" className="bg-bnb-dark">Select Category</option>
                {predefinedCategories?.map(cat => (
                  <option key={cat.name} value={cat.name} className="bg-bnb-dark">{cat.label}</option>
                ))}
              </select>
            </div>
            <Input label="Amount" type="number" placeholder="0.00" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
            <div className="md:col-span-2">
              <Input label="Notes (Description)" placeholder="Additional details..." value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <Button variant="ghost" type="button" onClick={() => setShowAddForm(false)} className="text-bnb-silver">Cancel</Button>
            <Button type="submit" className="btn-primary px-10 border-none">Save Record</Button>
          </div>
        </form>
      )}

      {/* Modern Filter Section */}
      <div className="flex flex-wrap items-center gap-4 glass-panel p-6 rounded-[28px] border-white/5">
        <div className="flex-1 min-w-[240px] relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30 group-focus-within:text-bnb-accent transition-colors" />
          <input 
            type="text" 
            placeholder="Search by notes or category (Press Enter)..."
            value={displaySearch}
            onChange={(e) => setDisplaySearch(e.target.value)}
            onKeyDown={handleSearchKeyPress}
            className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 h-12 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/20"
          />
        </div>

        <div className="flex gap-3">
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-2xl px-4 h-12 text-sm text-bnb-silver outline-none focus:ring-1 focus:ring-bnb-accent/50"
          >
            <option value="all" className="bg-bnb-dark">All Categories</option>
            {categories.map(cat => <option key={cat} value={cat} className="bg-bnb-dark">{cat}</option>)}
          </select>

          <select
            value={filterTimeframe}
            onChange={e => setFilterTimeframe(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-2xl px-4 h-12 text-sm text-bnb-silver outline-none focus:ring-1 focus:ring-bnb-accent/50"
          >
            <option value="all" className="bg-bnb-dark">All Time</option>
            <option value="monthly" className="bg-bnb-dark">This Month</option>
            <option value="yearly" className="bg-bnb-dark">This Year</option>
          </select>

          <select
            value={filterSort}
            onChange={e => setFilterSort(e.target.value)}
            className="bg-white/5 border border-white/5 rounded-2xl px-4 h-12 text-sm text-bnb-silver outline-none focus:ring-1 focus:ring-bnb-accent/50"
          >
            <option value="newest" className="bg-bnb-dark">Newest First</option>
            <option value="oldest" className="bg-bnb-dark">Oldest First</option>
            <option value="amount_high" className="bg-bnb-dark">Highest Amount</option>
            <option value="amount_low" className="bg-bnb-dark">Lowest Amount</option>
          </select>

          <Button variant="ghost" className="h-12 px-4 flex items-center justify-center border border-bnb-accent/30 bg-bnb-accent/10 rounded-2xl hover:bg-bnb-accent/20 text-bnb-accent hover:text-white" onClick={handleExport}>
            <Download className="w-5 h-5 mr-2" /> Export
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={filteredExpenses} isLoading={isLoading} />
      </div>

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Expense"
        message="This will permanently remove this expense record. The total balance will be updated automatically."
        confirmText="Delete Record"
        variant="danger"
      />
    </div>
  );
}

function Badge({ children, variant = 'neutral', className }: any) {
  const variants = {
    neutral: 'bg-white/5 text-bnb-silver border-white/10',
    success: 'bg-green-500/10 text-green-400 border-green-500/20',
    error: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return (
    <span className={clsx("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border", variants[variant as keyof typeof variants], className)}>
      {children}
    </span>
  );
}
