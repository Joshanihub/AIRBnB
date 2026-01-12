'use client';

import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { DataTable } from '@/components/admin/DataTable';
import { Badge } from '@/components/admin/Badge';
import { Payment } from '@/types';
import { Button } from '@/components/ui/Button';
import { CheckCircle2, MoreVertical } from 'lucide-react';

export default function PaymentsManagementPage() {
  const { data: payments, isLoading } = useAdminData(adminApiService.getPayments);

  const columns = [
    {
      header: 'Booking ID',
      accessor: (item: Payment) => <span className="font-medium text-gray-500">#{item.bookingId}</span>
    },
    {
      header: 'Client',
      accessor: 'userName' as keyof Payment
    },
    {
      header: 'Amount',
      accessor: (item: Payment) => <span className="font-bold text-gray-900">${item.amount.toLocaleString()}</span>
    },
    {
      header: 'M-Pesa ID',
      accessor: (item: Payment) => <code className="text-xs bg-gray-100 px-2 py-1 rounded">{item.transactionId}</code>
    },
    {
      header: 'Status',
      accessor: (item: Payment) => {
        const variants: Record<string, 'success' | 'warning' | 'error'> = {
          'Paid': 'success',
          'Pending': 'warning',
          'Failed': 'error',
        };
        return <Badge variant={variants[item.status]}>{item.status}</Badge>;
      }
    },
    {
      header: 'Actions',
      accessor: (item: Payment) => (
        <div className="flex items-center gap-2">
          {item.status === 'Pending' && (
            <Button size="sm" className="h-8 gap-1.5 px-3 bg-green-600 hover:bg-green-700">
              <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
            </Button>
          )}
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payments & Transactions</h1>
        <p className="text-sm text-gray-500">Track all incoming payments and M-Pesa transactions.</p>
      </div>

      <DataTable columns={columns} data={payments || []} isLoading={isLoading} />
    </div>
  );
}
