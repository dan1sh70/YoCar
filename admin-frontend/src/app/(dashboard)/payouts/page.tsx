/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  Wallet, 
  CheckCircle2, 
  RefreshCw, 
  Plus, 
  ArrowUpRight, 
  Building2, 
  CreditCard,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PayoutsPage() {
  const queryClient = useQueryClient();
  const [activeStatus, setActiveStatus] = useState<'PENDING' | 'PROCESSED'>('PENDING');
  const [activeType, setActiveType] = useState<string>('ALL');
  const [page, setPage] = useState(0);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestAmount, setRequestAmount] = useState('10000');
  const [accountNumber, setAccountNumber] = useState('987654321012');
  const [ifscCode, setIfscCode] = useState('HDFC0001234');
  const [holderName, setHolderName] = useState('');
  const limit = 20;

  // 1. Fetch current profile to know if Super Admin, Bus Vendor or Hotel Manager
  const { data: profile } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/profile');
        return res.data?.data || res.data;
      } catch {
        return null;
      }
    },
    staleTime: 60000,
  });

  const roleName = (profile?.role?.name || '').toLowerCase();
  const isBusVendor = roleName.includes('bus');
  const isHotelVendor = roleName.includes('hotel');
  const isVendor = isBusVendor || isHotelVendor;
  const vendorCompanyName = isBusVendor ? 'Shree Travels' : isHotelVendor ? 'Sea Adventure Diu' : 'Enterprise Vendor';

  // 2. Fetch payouts list
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-payouts', activeStatus, activeType, page],
    queryFn: async () => {
      const res = await apiClient.get('/payouts', {
        params: {
          status: activeStatus,
          type: activeType === 'ALL' ? undefined : activeType,
          page: page + 1,
          limit,
        },
      });
      return res.data?.data || res.data || { data: [], total: 0 };
    },
  });

  const items = Array.isArray(data) ? data : data?.data || [];

  // Filter if logged in as a specific vendor
  const displayItems = isVendor 
    ? items.filter((p: any) => {
        const pType = (p.type || '').toUpperCase();
        if (isBusVendor) return pType === 'BUS' || (p.vendorName && p.vendorName.includes('Shree'));
        if (isHotelVendor) return pType === 'HOTEL' || (p.vendorName && p.vendorName.includes('Adventure'));
        return true;
      })
    : items;

  // 3. Approve Payout Mutation (for Super Admin)
  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.post(`/payouts/${id}/approve`);
      return res.data?.data || res.data;
    },
    onSuccess: (data) => {
      const transferId = data?.razorpayTransferId || 'RZP-DISBURSED';
      toast.success(`Payout disbursed via RazorpayX! Transfer ID: ${transferId}`);
      queryClient.invalidateQueries({ queryKey: ['admin-payouts'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to approve payout');
    },
  });

  // 4. Request Payout Mutation (for Bus Vendor / Hotel Manager / Admin)
  const requestMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await apiClient.post('/payouts', payload);
      return res.data?.data || res.data;
    },
    onSuccess: () => {
      toast.success('Payout withdrawal requested successfully!');
      setIsRequestModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin-payouts'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || err.message || 'Failed to request payout');
    },
  });

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestAmount || Number(requestAmount) <= 0) {
      toast.error('Please enter a valid withdrawal amount');
      return;
    }
    requestMutation.mutate({
      amount: Number(requestAmount),
      vendor_name: vendorCompanyName,
      account_number: accountNumber,
      ifsc: ifscCode,
      holder_name: holderName || (profile?.name || vendorCompanyName),
      payment_method: 'BANK_TRANSFER',
    });
  };

  const columns = [
    {
      accessorKey: 'id',
      header: 'Payout ID',
      cell: ({ row }: any) => (
        <span className="font-mono text-xs font-bold text-slate-800">
          {row.getValue('id')?.slice(0, 8)}
        </span>
      ),
    },
    {
      accessorKey: 'vendor',
      header: 'Beneficiary / Account',
      cell: ({ row }: any) => {
        const item = row.original;
        const name = item.vendorName || item.partner_name || item.vendor_name || 'Vendor Enterprise';
        const bank = item.bankAccount?.accountNumberMask || item.bank_display_text || 'HDFC Bank (Linked)';
        return (
          <div>
            <div className="font-bold text-slate-800 text-xs">{name}</div>
            <div className="text-[11px] text-slate-400">{bank}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'amount',
      header: 'Net Amount',
      cell: ({ row }: any) => {
        const val = row.getValue('amount') || row.original.net_amount || 0;
        return <span className="font-extrabold text-slate-900 text-xs">₹{Number(val).toLocaleString('en-IN')}</span>;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }: any) => {
        const status = row.getValue('status');
        return (
          <span
            className={cn(
              'px-2.5 py-0.5 rounded-full text-[10px] font-bold',
              status === 'PROCESSED' || status === 'COMPLETED'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200',
            )}
          >
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Date',
      cell: ({ row }: any) => {
        const d = row.getValue('created_at') || row.original.requestedAt;
        return <span className="text-xs text-slate-500">{d ? new Date(d).toLocaleDateString('en-IN') : 'Recent'}</span>;
      },
    },
    {
      id: 'actions',
      header: 'Action',
      cell: ({ row }: any) => {
        const item = row.original;
        if (item.status === 'PROCESSED' || item.status === 'COMPLETED') {
          return (
            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Settled
            </span>
          );
        }
        if (isVendor) {
          return (
            <span className="text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
              Awaiting Admin Clearance
            </span>
          );
        }
        return (
          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-xs text-white"
            onClick={() => approveMutation.mutate(item.id)}
            disabled={approveMutation.isPending}
          >
            {approveMutation.isPending ? 'Processing...' : 'Approve & Pay'}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-600 border border-blue-200">
              {isBusVendor ? 'Bus Operator Portal' : isHotelVendor ? 'Hotel & Adventure Portal' : 'Master Admin'}
            </span>
            {isVendor && <span className="text-xs text-slate-500 font-bold">• {vendorCompanyName}</span>}
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2">
            Vendor Settlements & Payouts <Wallet className="w-6 h-6 text-emerald-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isVendor 
              ? 'Request earnings withdrawals directly to your verified commercial bank account.' 
              : 'Review pending vendor withdrawal requests and disburse payouts via RazorpayX.'}
          </p>
        </div>

        {/* Action Button: Request Payout */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setIsRequestModalOpen(true)}
            className="bg-[#0066FF] hover:bg-blue-700 text-white font-bold rounded-xl text-xs px-4 h-10 gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Request Payout
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => {
            setActiveStatus('PENDING');
            setPage(0);
          }}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-bold transition-all',
            activeStatus === 'PENDING'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          Pending Clearance
        </button>
        <button
          onClick={() => {
            setActiveStatus('PROCESSED');
            setPage(0);
          }}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-bold transition-all',
            activeStatus === 'PROCESSED'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          Disbursed History
        </button>
      </div>

      {/* Content Table / States */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {isLoading ? (
          <DataTableSkeleton columnCount={6} rowCount={6} />
        ) : isError ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600">Failed to load payout queue.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        ) : displayItems.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No {activeStatus.toLowerCase()} payouts</h3>
            <p className="text-xs text-slate-400">
              {isVendor 
                ? 'You do not have any pending payout requests. Click "Request Payout" above to withdraw earnings.' 
                : 'All settlement batches are currently up to date.'}
            </p>
            <Button 
              size="sm" 
              onClick={() => setIsRequestModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs mt-2"
            >
              Request Withdrawal
            </Button>
          </div>
        ) : (
          <DataTable columns={columns} data={displayItems} />
        )}
      </div>

      {/* Request Payout Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Request Payout Withdrawal</h3>
                  <p className="text-[11px] text-slate-400 font-medium">{vendorCompanyName}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsRequestModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Withdrawal Amount (₹)</label>
                <Input
                  type="number"
                  min="500"
                  required
                  value={requestAmount}
                  onChange={(e) => setRequestAmount(e.target.value)}
                  placeholder="e.g. 10000"
                  className="rounded-xl h-10 font-bold text-sm"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Minimum withdrawal amount is ₹500</span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Bank Account Number</label>
                <Input
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Account Number"
                  className="rounded-xl font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">IFSC Code</label>
                  <Input
                    required
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    placeholder="HDFC0001234"
                    className="rounded-xl font-mono text-xs uppercase"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Account Holder Name</label>
                  <Input
                    required
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder={profile?.name || vendorCompanyName}
                    className="rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="rounded-xl text-xs h-9"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={requestMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs h-9 px-5 gap-1.5 shadow-sm"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {requestMutation.isPending ? 'Submitting...' : 'Submit Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
