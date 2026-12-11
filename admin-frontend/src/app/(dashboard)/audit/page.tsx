/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShieldAlert, Search, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function AuditLogsPage() {
  const [adminId, setAdminId] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(0);
  const limit = 50;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-audit-logs', page, adminId, actionFilter],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/audit-logs', {
        params: {
          adminId: adminId || undefined,
          action: actionFilter || undefined,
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
      accessorKey: 'created_at',
      header: 'Timestamp',
      cell: ({ row }: any) => {
        const d = row.getValue('created_at');
        return <span className="font-mono text-xs text-slate-500">{d ? new Date(d).toLocaleString('en-IN') : 'Recent'}</span>;
      },
    },
    {
      accessorKey: 'action',
      header: 'Action',
      cell: ({ row }: any) => {
        const act = row.getValue('action') || 'ACTION';
        return <span className="font-bold text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{act}</span>;
      },
    },
    {
      accessorKey: 'resource',
      header: 'Target Resource',
      cell: ({ row }: any) => {
        const res = row.original.resource || 'RESOURCE';
        const resId = row.original.resource_id || '';
        return (
          <div className="text-xs">
            <span className="font-semibold text-slate-800">{res}</span>
            {resId && <span className="text-slate-400 font-mono text-[10px] ml-1">({resId.slice(0, 8)})</span>}
          </div>
        );
      },
    },
    {
      accessorKey: 'admin',
      header: 'Admin Actor',
      cell: ({ row }: any) => {
        const adm = row.original.admin?.name || row.original.admin?.email || row.original.admin_id || 'System';
        return <span className="text-xs text-slate-700 font-medium">{adm}</span>;
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Tamper-Proof Audit Trail <ShieldAlert className="w-6 h-6 text-blue-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Immutable system audit log recording all partner verifications, user suspensions, and payout authorizations.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-80">
          <Input
            placeholder="Filter by action (e.g. KYC, SUSPEND)..."
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(0);
            }}
            className="text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {isLoading ? (
          <DataTableSkeleton columnCount={4} rowCount={8} />
        ) : isError ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600">Failed to load audit trail.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No audit records</h3>
            <p className="text-xs text-slate-400">Security actions are preserved here.</p>
          </div>
        ) : (
          <DataTable columns={columns} data={items} />
        )}
      </div>
    </div>
  );
}
