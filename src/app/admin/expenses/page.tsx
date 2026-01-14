'use client';

import { useState } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Expense } from '@/types';
import { Plus, Trash2, Calendar, Tag, DollarSign, Download, Filter } from 'lucide-react';

export default function ExpensesPage() {
  const { data: expenses, isLoading, setData } = useAdminData(adminApiService.getExpenses);
  const [showAddForm, setShowAddForm] = useState(false);

  const totalExpenses = expenses?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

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
          -${item.amount.toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Expense) => (
        <button className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-red-500/30 text-bnb-silver hover:text-red-500 transition-all">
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
          <Button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary h-14 px-8 gap-2">
            <Plus className="w-5 h-5" /> Record Expense
          </Button>
        </div>
      </div>

      {showAddForm && (
        <div className="glass-panel p-8 rounded-[32px] border-bnb-accent/10 animate-in slide-in-from-top-4 duration-500">
          <h2 className="text-xl font-bold mb-8 text-bnb-cream">New Expense Entry</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Input label="Category" placeholder="e.g. Electricity" />
            <Input label="Amount" type="number" placeholder="0.00" />
            <div className="md:col-span-2">
              <Input label="Description / Notes" placeholder="Additional details..." />
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
            <Button variant="ghost" onClick={() => setShowAddForm(false)} className="text-bnb-silver">Cancel</Button>
            <Button className="btn-primary px-10">Save Record</Button>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3">
        <Button variant="ghost" size="sm" className="h-10 gap-2 border border-white/5 bg-white/5 rounded-xl text-bnb-silver">
          <Filter className="w-4 h-4" /> Filter
        </Button>
        <Button variant="ghost" size="sm" className="h-10 gap-2 border border-white/5 bg-white/5 rounded-xl text-bnb-silver">
          <Download className="w-4 h-4" /> Export
        </Button>
      </div>

      <div className="glass-panel rounded-[32px] overflow-hidden border-white/5 shadow-2xl">
        <DataTable columns={columns} data={expenses || []} isLoading={isLoading} />
      </div>
    </div>
  );
}
