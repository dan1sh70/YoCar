/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
import { Button } from '@/components/ui/button';
import { Car, Navigation, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function RidesPage() {
  const [activeTab, setActiveTab] = useState<'LIVE' | 'HISTORY'>('LIVE');
  const [page, setPage] = useState(0);
  const limit = 20;

  // Live Rides query (auto-refreshes every 15s)
  const {
    data: liveRides,
    isLoading: isLiveLoading,
    refetch: refetchLive,
  } = useQuery({
    queryKey: ['admin-rides-live'],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/rides/live');
      return res.data?.data || res.data || [];
    },
    refetchInterval: 15000,
    enabled: activeTab === 'LIVE',
  });

  // Completed/Cancelled Rides query
  const {
    data: historyRides,
    isLoading: isHistoryLoading,
    refetch: refetchHistory,
  } = useQuery({
    queryKey: ['admin-rides-history', page],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/rides', {
        params: { status: 'COMPLETED', page: page + 1, limit },
      });
      return res.data?.data || res.data || { data: [], total: 0 };
    },
    enabled: activeTab === 'HISTORY',
  });

  const liveList = Array.isArray(liveRides) ? liveRides : liveRides?.data || [];
  const historyList = Array.isArray(historyRides) ? historyRides : historyRides?.data || [];

  const columns = [
    {
      accessorKey: 'id',
      header: 'Ride ID',
      cell: ({ row }: any) => (
        <span className="font-mono text-xs font-bold text-slate-800">
          {row.getValue('id')?.slice(0, 8)}
        </span>
      ),
    },
    {
      accessorKey: 'route',
      header: 'Pickup & Drop',
      cell: ({ row }: any) => {
        const item = row.original;
        const pickup = item.pickup_address || item.pickupAddress || 'Origin';
        const drop = item.drop_address || item.dropAddress || 'Destination';
        return (
          <div className="text-xs max-w-xs truncate">
            <div className="font-semibold text-slate-800 truncate">From: {pickup}</div>
            <div className="text-slate-500 truncate">To: {drop}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'fare',
      header: 'Fare',
      cell: ({ row }: any) => {
        const fare = row.original.estimated_fare || row.original.fare || row.original.total_amount || 0;
        return <span className="font-extrabold text-xs text-slate-900">₹{fare}</span>;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }: any) => {
        const status = row.original.status || 'IN_PROGRESS';
        return (
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-[10px] font-bold',
              status === 'COMPLETED'
                ? 'bg-emerald-50 text-emerald-700'
                : status === 'CANCELLED'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-blue-50 text-blue-700 animate-pulse',
            )}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Time',
      cell: ({ row }: any) => {
        const d = row.getValue('created_at');
        return <span className="text-xs text-slate-500">{d ? new Date(d).toLocaleTimeString('en-IN') : 'Live'}</span>;
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Ride Hailing & Fleet Telemetry <Car className="w-6 h-6 text-orange-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time GPS tracking of active passenger rides and historical completed trip logs.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('LIVE')}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5',
            activeTab === 'LIVE' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Live Map & Active Rides
        </button>
        <button
          onClick={() => setActiveTab('HISTORY')}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-bold transition-all',
            activeTab === 'HISTORY' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          Completed Rides History
        </button>
      </div>

      {activeTab === 'LIVE' ? (
        <div className="space-y-6">
          {/* Simulated Live GPS Map Panel */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-md h-72 flex flex-col justify-between">
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-emerald-400 animate-spin" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Live GPS Radar Telemetry (Auto-refresh 15s)
                </span>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-800 rounded-lg text-emerald-400">
                {liveList.length} Cabs On Active Trip
              </span>
            </div>

            {/* Radar / Grid Background Simulation */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>

            {/* Simulated Live Coordinates Markers */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 my-auto">
              {liveList.slice(0, 4).map((ride: any, index: number) => (
                <div key={ride.id || index} className="p-3 bg-slate-800/90 rounded-xl border border-slate-700/80">
                  <div className="flex items-center justify-between text-[11px] font-bold text-orange-400">
                    <span>Cab #{index + 1}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <div className="text-xs font-medium text-slate-300 mt-1 truncate">
                    {ride.driver_name || 'Driver En Route'}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    Lat: {ride.driver_latitude || '15.498'} | Lng: {ride.driver_longitude || '73.827'}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-slate-400 z-10 flex items-center justify-between">
              <span>Telemetry sync channel: WebSocket wss://api.YOCAR.co/socket.io/</span>
              <span>All systems synchronized</span>
            </div>
          </div>

          {/* Active Rides Table */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Active Trip Dossiers</h3>
            {isLiveLoading ? (
              <DataTableSkeleton columnCount={5} rowCount={4} />
            ) : liveList.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No active rides in dispatch right now.
              </div>
            ) : (
              <DataTable columns={columns} data={liveList} />
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          {isHistoryLoading ? (
            <DataTableSkeleton columnCount={5} rowCount={6} />
          ) : historyList.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">No completed rides recorded</h3>
            </div>
          ) : (
            <DataTable columns={columns} data={historyList} />
          )}
        </div>
      )}
    </div>
  );
}
