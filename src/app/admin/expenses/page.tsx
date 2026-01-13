'use client';

import { useState } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Expense } from '@/types';
import { Plus, Trash2, Calendar, Tag, DollarSign } from 'lucide-react';

export default function ExpensesPage() {
  const { data: expenses, isLoading, setData } = useAdminData(adminApiService.getExpenses);
  const [showAddForm, setShowAddForm] = useState(false);

  const totalExpenses = expenses?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

  const columns = [
    {
      header: 'Date',
      accessor: (item: Expense) => (
        <div className="flex items-center gap-2 text-bnb-silver text-sm">
          <Calendar className="w-4 h-4" />
          {item.expense_date}
        </div>
      )
    },
    {
      header: 'Category',
      accessor: (item: Expense) => (
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-bnb-accent/60" />
          <span className="font-medium text-bnb-cream">{item.category}</span>
        </div>
      )
    },
    {
      header: 'Notes',
      accessor: (item: Expense) => (
        <span className="text-bnb-silver/70">{item.notes || 'No notes'}</span>
      )
    },
    {
      header: 'Amount',
      accessor: (item: Expense) => (
        <span className="font-bold text-red-400">-${item.amount.toLocaleString()}</span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Expense) => (
        <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-white/5 text-bnb-silver hover:text-red-500 transition-all">
          <Trash2 className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">Expenses Tracking</h1>
          <p className="text-sm text-bnb-silver/60">Monitor and manage your business outflows.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="glass-panel px-6 py-3 rounded-2xl">
            <p className="text-[10px] uppercase font-bold text-bnb-silver/40">Total Monthly</p>
            <p className="text-xl font-bold text-red-400">-${totalExpenses.toLocaleString()}</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2 h-12">
            <Plus className="w-4 h-4" /> Add Expense
          </Button>
        </div>
      </div>

      {showAddForm && (
        <div className="glass-panel p-8 rounded-3xl animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-lg font-bold mb-6 text-bnb-cream">Record New Expense</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Input label="Category" placeholder="e.g. Cleaning" />
            <Input label="Amount" type="number" placeholder="0.00" />
            <div className="md:col-span-2">
              <Input label="Notes" placeholder="What was this for?" />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setShowAddForm(false)} className="text-bnb-silver">Cancel</Button>
            <Button>Save Expense</Button>
          </div>
        </div>
      )}

      <div className="glass-panel rounded-3xl overflow-hidden">
        <DataTable columns={columns} data={expenses || []} isLoading={isLoading} />
      </div>
    </div>
  );
}
