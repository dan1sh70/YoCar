/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
import { Button } from '@/components/ui/button';
import { CreditCard, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TransactionsPage() {
  const [activeType, setActiveType] = useState<string>('ALL');
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-transactions', activeType, page],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/transactions', {
        params: {
          type: activeType === 'ALL' ? undefined : activeType,
          page: page + 1,
          limit,
        },
      });
      return res.data?.data || res.data || { data: [], total: 0 };
    },
  });

  const items = Array.isArray(data) ? data : data?.data || [];

  const columns = [
    {
      accessorKey: 'id',
      header: 'Transaction Reference',
      cell: ({ row }: any) => (
        <span className="font-mono text-xs font-bold text-slate-800">
          {row.getValue('id')?.slice(0, 12)}
        </span>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }: any) => {
        const type = row.getValue('type') || 'CREDIT';
        return (
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-[10px] font-bold',
              type === 'CREDIT'
                ? 'bg-emerald-50 text-emerald-700'
                : type === 'REFUND'
                ? 'bg-blue-50 text-blue-700'
                : 'bg-rose-50 text-rose-700',
            )}
          >
            {type}
          </span>
        );
      },
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }: any) => {
        const amt = row.getValue('amount') || 0;
        return <span className="font-black text-xs text-slate-900">₹{Number(amt).toLocaleString('en-IN')}</span>;
      },
    },
    {
      accessorKey: 'user',
      header: 'User / Account',
      cell: ({ row }: any) => {
        const u = row.original.user_name || row.original.user_phone || row.original.user_id || 'User';
        return <span className="text-xs text-slate-700 font-medium">{u}</span>;
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Timestamp',
      cell: ({ row }: any) => {
        const d = row.getValue('created_at');
        return <span className="text-xs text-slate-500">{d ? new Date(d).toLocaleString('en-IN') : 'Recent'}</span>;
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Payment & Wallet Transactions <CreditCard className="w-6 h-6 text-emerald-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Master financial ledger recording consumer wallet top-ups, booking debits, and refunds.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {['ALL', 'CREDIT', 'DEBIT', 'REFUND'].map((t) => (
          <button
            key={t}
            onClick={() => {
              setActiveType(t);
              setPage(0);
            }}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activeType === t ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {isLoading ? (
          <DataTableSkeleton columnCount={5} rowCount={6} />
        ) : isError ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600">Failed to load transactions ledger.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No transactions recorded</h3>
            <p className="text-xs text-slate-400">Financial entries will be posted here automatically.</p>
          </div>
        ) : (
          <DataTable columns={columns} data={items} />
        )}
      </div>
    </div>
  );
}
