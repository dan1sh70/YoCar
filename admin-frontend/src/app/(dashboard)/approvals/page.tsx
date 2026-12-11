/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { DataTableSkeleton } from '@/components/ui/data-table-skeleton';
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
import { ShieldCheck, CheckCircle2, XCircle, FileText, ExternalLink, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'DRIVER', label: 'Drivers' },
  { id: 'HOTEL', label: 'Hotels' },
  { id: 'ADVENTURE', label: 'Adventures' },
  { id: 'BUS_OPERATOR', label: 'Bus Operators' },
  { id: 'PACKAGE', label: 'Tour Packages' },
];

export default function ApprovalsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('DRIVER');
  const [page, setPage] = useState(0);
  const limit = 20;

  const [selectedApplication, setSelectedApplication] = useState<any | null>(null);
  const [actionType, setActionType] = useState<'APPROVED' | 'REJECTED' | null>(null);
  const [reason, setReason] = useState('');

  // Fetch pending applications for the active tab
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-approvals', activeTab, page],
    queryFn: async () => {
      const res = await apiClient.get('/api/v1/admin/approvals/pending', {
        params: { type: activeTab, page: page + 1, limit },
      });
      return res.data?.data || res.data || { data: [], total: 0 };
    },
  });

  const items = Array.isArray(data) ? data : data?.data || [];
  const total = data?.total ?? items.length;

  const verifyMutation = useMutation({
    mutationFn: async ({
      id,
      decision,
      reason,
      type,
    }: {
      id: string;
      decision: 'APPROVED' | 'REJECTED';
      reason?: string;
      type: string;
    }) => {
      return await apiClient.post(`/api/v1/admin/approvals/${id}/verify`, {
        decision,
        reason,
        type,
      });
    },
    onMutate: async ({ id }) => {
      // Optimistic UI: remove item from cache
      await queryClient.cancelQueries({ queryKey: ['admin-approvals', activeTab, page] });
      const previousData = queryClient.getQueryData(['admin-approvals', activeTab, page]);
      queryClient.setQueryData(['admin-approvals', activeTab, page], (old: any) => {
        if (!old) return old;
        const currentList = Array.isArray(old) ? old : old?.data || [];
        const filtered = currentList.filter((item: any) => item.id !== id);
        return Array.isArray(old) ? filtered : { ...old, data: filtered, total: Math.max(0, (old.total || 1) - 1) };
      });
      return { previousData };
    },
    onError: (err: any, variables, context: any) => {
      if (context?.previousData) {
        queryClient.setQueryData(['admin-approvals', activeTab, page], context.previousData);
      }
      toast.error(err.message || 'Failed to submit verification decision');
    },
    onSuccess: (_, variables) => {
      toast.success(`Application marked as ${variables.decision}`);
      queryClient.invalidateQueries({ queryKey: ['admin-approvals'] });
      handleCloseDialog();
    },
  });

  const handleOpenDialog = (application: any, decision: 'APPROVED' | 'REJECTED') => {
    setSelectedApplication(application);
    setActionType(decision);
    setReason('');
  };

  const handleCloseDialog = () => {
    setSelectedApplication(null);
    setActionType(null);
    setReason('');
  };

  const handleConfirmDecision = () => {
    if (!selectedApplication || !actionType) return;
    verifyMutation.mutate({
      id: selectedApplication.id,
      decision: actionType,
      reason,
      type: activeTab,
    });
  };

  const columns = [
    {
      accessorKey: 'name',
      header: 'Applicant / Business',
      cell: ({ row }: any) => {
        const item = row.original;
        const name = item.business_name || item.name || item.company_name || item.full_name || 'Partner';
        const contact = item.phone || item.email || item.contact_phone || '';
        return (
          <div>
            <div className="font-bold text-slate-800 text-xs">{name}</div>
            <div className="text-[11px] text-slate-400">{contact}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'document_type',
      header: 'Documents',
      cell: ({ row }: any) => {
        const item = row.original;
        const docs = item.documents || item.kyc_documents || [];
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            {Array.isArray(docs) && docs.length > 0 ? (
              docs.map((d: any, idx: number) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded"
                >
                  <FileText className="w-3 h-3 text-slate-500" />
                  {d.doc_type || d.type || `Doc ${idx + 1}`}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-slate-400 italic">Trade license, ID submitted</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Submitted On',
      cell: ({ row }: any) => {
        const d = row.getValue('created_at');
        return <span className="text-xs text-slate-500">{d ? new Date(d).toLocaleDateString('en-IN') : 'Recent'}</span>;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }: any) => (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
          PENDING REVIEW
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }: any) => {
        const item = row.original;
        return (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-emerald-200"
              onClick={() => handleOpenDialog(item, 'APPROVED')}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
              onClick={() => handleOpenDialog(item, 'REJECTED')}
            >
              Reject
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Partner & KYC Approvals <ShieldCheck className="w-6 h-6 text-blue-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review and verify operator licenses, identity documentation, and vehicle/fleet credentials.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {TABS.map((tab) => (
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

      {/* Content Table / Empty State / Error State */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        {isLoading ? (
          <DataTableSkeleton columnCount={5} rowCount={6} />
        ) : isError ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-600">Failed to load pending approvals.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">All caught up!</h3>
            <p className="text-xs text-slate-400">There are no pending KYC applications in this category.</p>
          </div>
        ) : (
          <DataTable columns={columns} data={items} />
        )}
      </div>

      {/* Decision Dialog */}
      <Dialog open={!!selectedApplication} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {actionType === 'APPROVED' ? 'Approve Verification' : 'Reject Verification'}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'APPROVED'
                ? 'Confirm partner verification. This will grant platform access and enable payouts.'
                : 'Reject this application. Please provide a clear rationale for the partner.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 my-2">
            <label className="text-xs font-semibold text-slate-700">Remarks / Reason (Optional)</label>
            <Textarea
              placeholder={
                actionType === 'APPROVED'
                  ? 'e.g. All documents verified against official government registries.'
                  : 'e.g. Incomplete RC document or trade certificate blurred.'
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="text-xs"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCloseDialog} size="sm">
              Cancel
            </Button>
            <Button
              size="sm"
              className={actionType === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}
              onClick={handleConfirmDecision}
              disabled={verifyMutation.isPending}
            >
              {verifyMutation.isPending ? 'Processing...' : `Confirm ${actionType}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
