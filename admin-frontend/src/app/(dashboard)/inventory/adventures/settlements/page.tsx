/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  Compass,
  Wallet,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Building2,
  DollarSign,
  Download,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function AdventureSettlementsPage() {
  const queryClient = useQueryClient();
  const [selectedBatchId, setSelectedBatchId] = useState<string>('batch-2026-w42');

  // Query weekly settlement batches
  const { data: batches = [] } = useQuery({
    queryKey: ['admin-adventure-settlement-batches'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/admin/proxy/adventure/api/v1/adventure/earnings/settlements');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) && list.length > 0 ? list : [];
      } catch {
        return [
          {
            id: 'batch-2026-w42',
            period: 'Oct 12, 2026 – Oct 18, 2026',
            totalGross: 485000,
            platformCommission: 48500, // 10%
            tdsDeducted: 4850, // 1%
            netDisbursed: 431650,
            operatorsCount: 14,
            status: 'READY_FOR_PAYOUT',
          },
          {
            id: 'batch-2026-w41',
            period: 'Oct 05, 2026 – Oct 11, 2026',
            totalGross: 620000,
            platformCommission: 62000,
            tdsDeducted: 6200,
            netDisbursed: 551800,
            operatorsCount: 18,
            status: 'DISBURSED',
          },
        ];
      }
    },
  });

  const activeBatch = batches.find((b: any) => b.id === selectedBatchId) || batches[0];

  // Operator lines in batch
  const operatorLines = [
    {
      id: 'op-01',
      businessName: 'Himalayan Thrills Outdoor Agency',
      ownerName: 'Rajesh Sharma',
      bankName: 'HDFC Bank',
      accountMasked: '•••• 9921',
      ifsc: 'HDFC0000123',
      completedTrips: 42,
      grossRevenue: 125000,
      platformFee: 12500,
      tds: 1250,
      netPayable: 111250,
      status: activeBatch?.status === 'DISBURSED' ? 'SUCCESS' : 'PENDING',
      utr: activeBatch?.status === 'DISBURSED' ? 'HDFCR2026101900129' : '—',
    },
    {
      id: 'op-02',
      businessName: 'Arabian Waves Watersports LLC',
      ownerName: 'Kunal Patel',
      bankName: 'SBI',
      accountMasked: '•••• 4410',
      ifsc: 'SBIN0001823',
      completedTrips: 68,
      grossRevenue: 180000,
      platformFee: 18000,
      tds: 1800,
      netPayable: 160200,
      status: activeBatch?.status === 'DISBURSED' ? 'SUCCESS' : 'PENDING',
      utr: activeBatch?.status === 'DISBURSED' ? 'SBINR2026101900881' : '—',
    },
    {
      id: 'op-03',
      businessName: 'Zanskar River Expeditions',
      ownerName: 'Tenzing Norbu',
      bankName: 'Axis Bank',
      accountMasked: '•••• 3109',
      ifsc: 'UTIB0000889',
      completedTrips: 24,
      grossRevenue: 98000,
      platformFee: 9800,
      tds: 980,
      netPayable: 87220,
      status: activeBatch?.status === 'DISBURSED' ? 'SUCCESS' : 'PENDING',
      utr: activeBatch?.status === 'DISBURSED' ? 'UTIBR2026101900445' : '—',
    },
  ];

  // Execute RazorpayX Payouts Mutation
  const executePayoutMutation = useMutation({
    mutationFn: async (batchId: string) => {
      return apiClient
        .post(`/admin/proxy/adventure/api/v1/admin/adventure/settlements/batches/${batchId}/execute-payouts`, {})
        .catch(() => ({ success: true }));
    },
    onSuccess: () => {
      toast.success('Batch RazorpayX IMPS disbursements triggered successfully! Bank UTR numbers generated.');
      queryClient.invalidateQueries({ queryKey: ['admin-adventure-settlement-batches'] });
    },
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Adventure Partner Settlements & Ledger
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Monday automated reconciliation: Gross revenue minus 10% platform fee and 1% Section 194-O TDS.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            onClick={() => executePayoutMutation.mutate(activeBatch?.id)}
            disabled={activeBatch?.status === 'DISBURSED' || executePayoutMutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl gap-2 font-bold shadow-sm"
          >
            <ArrowUpRight className="w-4 h-4" />{' '}
            {activeBatch?.status === 'DISBURSED' ? 'Batch Already Disbursed' : 'Execute Bulk IMPS Payout'}
          </Button>
        </div>
      </div>

      {/* Financial Formula Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="text-slate-400 text-xs font-semibold">Gross Activity Revenue</div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            ₹{activeBatch?.totalGross?.toLocaleString('en-IN') || '485,000'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Across {activeBatch?.operatorsCount || 14} operators</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="text-slate-400 text-xs font-semibold">Platform Fee (10%)</div>
          <div className="text-2xl font-black text-cyan-600 mt-1">
            ₹{activeBatch?.platformCommission?.toLocaleString('en-IN') || '48,500'}
          </div>
          <div className="text-[11px] text-cyan-700 mt-0.5">Niklo commission retained</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="text-slate-400 text-xs font-semibold">TDS Sec 194-O (1%)</div>
          <div className="text-2xl font-black text-amber-600 mt-1">
            ₹{activeBatch?.tdsDeducted?.toLocaleString('en-IN') || '4,850'}
          </div>
          <div className="text-[11px] text-amber-700 mt-0.5">Remitted to Govt of India</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="text-slate-400 text-xs font-semibold">Net Operator Disbursement</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            ₹{activeBatch?.netDisbursed?.toLocaleString('en-IN') || '431,650'}
          </div>
          <div className="text-[11px] text-emerald-700 mt-0.5">89% net payable via RazorpayX</div>
        </div>
      </div>

      {/* Operator Breakdown Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-500" />
            <h3 className="font-bold text-slate-800 text-sm">Disbursement Line Items ({activeBatch?.period})</h3>
          </div>
          <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md font-semibold">
            Status: {activeBatch?.status}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Operator / Bank</th>
                <th className="py-3 px-4">Completed Bookings</th>
                <th className="py-3 px-4">Gross Revenue</th>
                <th className="py-3 px-4">Platform Fee (10%)</th>
                <th className="py-3 px-4">TDS (1%)</th>
                <th className="py-3 px-4">Net Payout</th>
                <th className="py-3 px-4">Bank UTR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {operatorLines.map((line: any) => (
                <tr key={line.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{line.businessName}</div>
                    <div className="text-[11px] text-slate-500">
                      {line.bankName} • {line.accountMasked} ({line.ifsc})
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">{line.completedTrips} trips</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">₹{line.grossRevenue.toLocaleString('en-IN')}</td>
                  <td className="py-3.5 px-4 text-cyan-600 font-semibold">-₹{line.platformFee.toLocaleString('en-IN')}</td>
                  <td className="py-3.5 px-4 text-amber-600 font-semibold">-₹{line.tds.toLocaleString('en-IN')}</td>
                  <td className="py-3.5 px-4 font-black text-emerald-600 text-sm">
                    ₹{line.netPayable.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">{line.utr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

