/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Users, Search, Ban, CheckCircle2, RefreshCw } from 'lucide-react';

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const limit = 20;

  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [suspendReason, setSuspendReason] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-users-list', page, searchTerm],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/users', {
        params: { search: searchTerm || undefined, page: page + 1, limit },
      });
      return res.data?.data || res.data || { data: [], total: 0 };
    },
  });

  const items = Array.isArray(data) ? data : data?.data || [];
  const total = data?.total ?? items.length;

  const suspendMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      return await apiClient.post(`/api/v1/admin/users/${id}/suspend`, { reason });
    },
    onSuccess: () => {
      toast.success('User account has been suspended');
      queryClient.invalidateQueries({ queryKey: ['admin-users-list'] });
      setSelectedUser(null);
      setSuspendReason('');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to suspend user');
    },
  });

  const columns = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }: any) => {
        const item = row.original;
        const name = item.name || `${item.first_name || ''} ${item.last_name || ''}`.trim() || 'Passenger';
        return <span className="font-bold text-slate-800 text-xs">{name}</span>;
      },
    },
    {
      accessorKey: 'contact',
      header: 'Email / Phone',
      cell: ({ row }: any) => {
        const item = row.original;
        return (
          <div className="text-xs">
            <div className="text-slate-700 font-medium">{item.phone || item.mobile || 'No Phone'}</div>
            <div className="text-slate-400 text-[11px]">{item.email || 'No Email'}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'kyc_status',
      header: 'KYC Status',
      cell: ({ row }: any) => {
        const status = row.original.id_verification_status || row.original.kyc_status || 'VERIFIED';
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Registered',
      cell: ({ row }: any) => {
        const d = row.getValue('created_at');
        return <span className="text-xs text-slate-500">{d ? new Date(d).toLocaleDateString('en-IN') : 'Recent'}</span>;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }: any) => {
        const user = row.original;
        return (
          <Button
            size="sm"
            variant="outline"
            className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 gap-1"
            onClick={() => setSelectedUser(user)}
          >
            <Ban className="w-3.5 h-3.5" /> Suspend
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            User Directory <Users className="w-6 h-6 text-indigo-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage passenger accounts, KYC verification badges, and account access policies.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-72">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              placeholder="Search by name, phone or email..."
              className="pl-9 text-xs"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {isLoading ? (
          <DataTableSkeleton columnCount={5} rowCount={6} />
        ) : isError ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600">Failed to load user directory.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No users found</h3>
            <p className="text-xs text-slate-400">Try adjusting your search criteria.</p>
          </div>
        ) : (
          <DataTable columns={columns} data={items} />
        )}
      </div>

      {/* Suspend Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-rose-600 flex items-center gap-2">
              <Ban className="w-5 h-5" /> Suspend User Account
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to suspend this user? This will revoke active sessions and block new bookings.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 my-2">
            <label className="text-xs font-semibold text-slate-700">Reason for Suspension</label>
            <Textarea
              placeholder="Provide justification (e.g. repeated cancellations, fraudulent chargebacks)..."
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              className="text-xs"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSelectedUser(null)} size="sm">
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-rose-600 hover:bg-rose-700"
              onClick={() =>
                suspendMutation.mutate({ id: selectedUser.id, reason: suspendReason })
              }
              disabled={suspendMutation.isPending}
            >
              {suspendMutation.isPending ? 'Suspending...' : 'Confirm Suspension'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
