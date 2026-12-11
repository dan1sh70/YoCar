/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
import { Button } from '@/components/ui/button';
import { Car, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DriversPage() {
  const [activeStatus, setActiveStatus] = useState<string>('ACTIVE');
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-drivers-list', activeStatus, page],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/drivers', {
        params: { status: activeStatus, page: page + 1, limit },
      });
      return res.data?.data || res.data || { data: [], total: 0 };
    },
  });

  const items = Array.isArray(data) ? data : data?.data || [];

  const columns = [
    {
      accessorKey: 'name',
      header: 'Driver Name',
      cell: ({ row }: any) => {
        const item = row.original;
        const name = item.name || item.full_name || 'Driver Partner';
        const phone = item.phone || item.mobile || '';
        return (
          <div>
            <div className="font-bold text-slate-800 text-xs">{name}</div>
            <div className="text-[11px] text-slate-400">{phone}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'vehicle',
      header: 'Vehicle Model & Plate',
      cell: ({ row }: any) => {
        const item = row.original;
        const model = item.vehicle_model || item.vehicleModel || 'Sedan';
        const plate = item.vehicle_plate || item.vehicle_number || item.licensePlate || 'DL-01-XXXX';
        return (
          <div className="text-xs">
            <span className="font-semibold text-slate-700">{model}</span>
            <div className="text-[11px] text-slate-400 font-mono">{plate}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'duty_status',
      header: 'Duty Status',
      cell: ({ row }: any) => {
        const isOnline = row.original.is_online ?? true;
        return (
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-[10px] font-bold',
              isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600',
            )}
          >
            {isOnline ? 'ON DUTY' : 'OFFLINE'}
          </span>
        );
      },
    },
    {
      accessorKey: 'rating',
      header: 'Rating',
      cell: ({ row }: any) => (
        <span className="font-bold text-xs text-amber-600">★ {row.original.rating || '4.9'}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Account Status',
      cell: ({ row }: any) => {
        const status = row.original.status || 'ACTIVE';
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            {status}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Driver Partners <Car className="w-6 h-6 text-orange-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor active fleet drivers, real-time duty states, vehicle assignments, and earnings.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {['ACTIVE', 'PENDING', 'SUSPENDED'].map((st) => (
          <button
            key={st}
            onClick={() => {
              setActiveStatus(st);
              setPage(0);
            }}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activeStatus === st ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100',
            )}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {isLoading ? (
          <DataTableSkeleton columnCount={5} rowCount={6} />
        ) : isError ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600">Failed to load drivers list.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No {activeStatus.toLowerCase()} drivers</h3>
            <p className="text-xs text-slate-400">Drivers in this status will appear here.</p>
          </div>
        ) : (
          <DataTable columns={columns} data={items} />
        )}
      </div>
    </div>
  );
}
