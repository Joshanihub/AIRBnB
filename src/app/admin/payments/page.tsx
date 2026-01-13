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
      accessor: (item: Payment) => <span className="font-medium text-bnb-silver">#{item.booking_id}</span>
    },
    {
      header: 'Client',
      accessor: (item: Payment) => <span className="text-bnb-cream">{item.user_name || 'N/A'}</span>
    },
    {
      header: 'Amount',
      accessor: (item: Payment) => <span className="font-bold text-bnb-cream">${item.amount?.toLocaleString()}</span>
    },
    {
      header: 'M-Pesa ID',
      accessor: (item: Payment) => <code className="text-xs bg-white/5 px-2 py-1 rounded text-bnb-accent border border-white/5">{item.mpesa_transaction_id || 'PENDING'}</code>
    },
    {
      header: 'Status',
      accessor: (item: Payment) => {
        const variants: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
          'paid': 'success',
          'pending': 'warning',
          'failed': 'error',
        };
        return <Badge variant={variants[item.status.toLowerCase()] || 'neutral'}>{item.status}</Badge>;
      }
    },
    {
      header: 'Actions',
      accessor: (item: Payment) => (
        <div className="flex items-center gap-2">
          {item.status.toLowerCase() === 'pending' && (
            <Button size="sm" className="h-8 gap-1.5 px-3 bg-green-600 hover:bg-green-700 text-white border-none">
              <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
            </Button>
          )}
          <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-white/5 text-bnb-silver transition-all">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-bnb-cream">Payments & Transactions</h1>
        <p className="text-sm text-bnb-silver/60">Track all incoming payments and M-Pesa transactions.</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <DataTable columns={columns} data={payments || []} isLoading={isLoading} />
      </div>
    </div>
  );
}
