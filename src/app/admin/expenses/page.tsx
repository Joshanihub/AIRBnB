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
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <Calendar className="w-4 h-4" />
          {item.date}
        </div>
      )
    },
    {
      header: 'Category',
      accessor: (item: Expense) => (
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-gray-400" />
          <span className="font-medium text-gray-900">{item.category}</span>
        </div>
      )
    },
    {
      header: 'Description',
      accessor: 'description' as keyof Expense
    },
    {
      header: 'Amount',
      accessor: (item: Expense) => (
        <span className="font-bold text-red-600">-${item.amount.toLocaleString()}</span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Expense) => (
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:text-red-600">
          <Trash2 className="w-4 h-4" />
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses Tracking</h1>
          <p className="text-sm text-gray-500">Monitor and manage your business outflows.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white px-4 py-2 border rounded-lg shadow-sm">
            <p className="text-[10px] uppercase font-bold text-gray-400">Total Monthly</p>
            <p className="text-lg font-bold text-red-600">-${totalExpenses.toLocaleString()}</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="gap-2">
            <Plus className="w-4 h-4" /> Add Expense
          </Button>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl border shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-lg font-bold mb-4">Record New Expense</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input label="Category" placeholder="e.g. Cleaning" />
            <Input label="Amount" type="number" placeholder="0.00" />
            <div className="md:col-span-2">
              <Input label="Description" placeholder="What was this for?" />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            <Button>Save Expense</Button>
          </div>
        </div>
      )}

      <DataTable columns={columns} data={expenses || []} isLoading={isLoading} />
    </div>
  );
}
