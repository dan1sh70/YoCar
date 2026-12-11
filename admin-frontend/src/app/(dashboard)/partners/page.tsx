/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
import { Button } from '@/components/ui/button';
import { Building2, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

const PARTNER_TABS = [
  { id: 'HOTEL', label: 'Hotels & Homestays' },
  { id: 'BUS_OPERATOR', label: 'Bus Operators' },
  { id: 'PACKAGE', label: 'Tour Operators' },
  { id: 'ADVENTURE', label: 'Adventure Hosts' },
];

export default function PartnersPage() {
  const [activeTab, setActiveTab] = useState('HOTEL');
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-partners-list', activeTab, page],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/partners', {
        params: { type: activeTab, page: page + 1, limit },
      });
      return res.data?.data || res.data || { data: [], total: 0 };
    },
  });

  const items = Array.isArray(data) ? data : data?.data || [];

  const columns = [
    {
      accessorKey: 'name',
      header: 'Partner Enterprise',
      cell: ({ row }: any) => {
        const item = row.original;
        const name = item.business_name || item.name || item.company_name || 'Enterprise Partner';
        const location = item.city || item.location || 'India';
        return (
          <div>
            <div className="font-bold text-slate-800 text-xs">{name}</div>
            <div className="text-[11px] text-slate-400">{location}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'contact',
      header: 'Contact Info',
      cell: ({ row }: any) => {
        const item = row.original;
        return (
          <div className="text-xs">
            <div className="text-slate-700 font-medium">{item.phone || item.contact_phone || 'No phone'}</div>
            <div className="text-slate-400 text-[11px]">{item.email || 'No email'}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'verification_status',
      header: 'Verification Status',
      cell: ({ row }: any) => {
        const st = row.original.verification_status || row.original.status || 'APPROVED';
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            {st}
          </span>
        );
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Onboarded',
      cell: ({ row }: any) => {
        const d = row.getValue('created_at');
        return <span className="text-xs text-slate-500">{d ? new Date(d).toLocaleDateString('en-IN') : 'Recent'}</span>;
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Service Partners Directory <Building2 className="w-6 h-6 text-blue-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Active verified vendors across all YOCAR verticals and commercial settlement accounts.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {PARTNER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setPage(0);
            }}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {isLoading ? (
          <DataTableSkeleton columnCount={4} rowCount={6} />
        ) : isError ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600">Failed to load partners.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No partners in this category</h3>
            <p className="text-xs text-slate-400">Onboarded partners will be indexed here.</p>
          </div>
        ) : (
          <DataTable columns={columns} data={items} />
        )}
      </div>
    </div>
  );
}
