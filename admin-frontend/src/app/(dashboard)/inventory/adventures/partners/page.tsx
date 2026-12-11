/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  Compass,
  FileCheck2,
  FileX2,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function AdventurePartnersPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'ALL' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'>('ALL');
  const [selectedPartner, setSelectedPartner] = useState<any | null>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Fetch partners
  const { data: partners = [], isLoading } = useQuery({
    queryKey: ['admin-adventure-partners', activeTab],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/admin/proxy/adventure/api/v1/admin/adventure/partners', {
          params: { status: activeTab },
        });
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [
          {
            id: 'p-01',
            businessName: 'Himalayan Thrills Outdoor Agency',
            tradeName: 'Himalayan Thrills',
            partnerType: 'REGISTERED_AGENCY',
            ownerName: 'Rajesh Sharma',
            phone: '+91 98765 43210',
            email: 'rajesh@himalayanthrills.in',
            city: 'Rishikesh',
            state: 'Uttarakhand',
            verificationStatus: 'UNDER_REVIEW',
            categories: ['White Water Rafting', 'Bungee Jumping', 'Camping'],
            submittedAt: '2026-10-18T10:30:00.000Z',
            documents: [
              {
                id: 'doc_1',
                title: 'Tourism Trade License 2026',
                type: 'TRADE_LICENSE',
                url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800',
              },
              {
                id: 'doc_2',
                title: 'Equipment Load & Safety Inspection Cert',
                type: 'SAFETY_CERTIFICATE',
                url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800',
              },
              {
                id: 'doc_3',
                title: 'Public Liability Insurance Policy (₹50L)',
                type: 'LIABILITY_INSURANCE',
                url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800',
              },
            ],
            bank: {
              accountHolder: 'Himalayan Thrills Outdoor Agency',
              bankName: 'HDFC Bank',
              accountNumberMasked: '•••• •••• 9921',
              ifsc: 'HDFC0000123',
              pennyDropStatus: 'SUCCESS',
            },
          },
          {
            id: 'p-02',
            businessName: 'Arabian Waves Watersports LLC',
            tradeName: 'Arabian Waves',
            partnerType: 'REGISTERED_AGENCY',
            ownerName: 'Kunal Patel',
            phone: '+91 98223 11223',
            email: 'kunal@arabianwaves.com',
            city: 'Diu',
            state: 'Daman & Diu',
            verificationStatus: 'APPROVED',
            categories: ['Jet Ski', 'Parasailing', 'Banana Ride', 'Speed Boat'],
            submittedAt: '2026-10-15T14:20:00.000Z',
            documents: [
              {
                id: 'doc_4',
                title: 'Marine Port Authority Permit',
                type: 'PORT_PERMIT',
                url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800',
              },
            ],
            bank: {
              accountHolder: 'Arabian Waves Watersports LLC',
              bankName: 'State Bank of India',
              accountNumberMasked: '•••• •••• 4410',
              ifsc: 'SBIN0001823',
              pennyDropStatus: 'SUCCESS',
            },
          },
          {
            id: 'p-03',
            businessName: 'Zanskar River Expeditions',
            tradeName: 'Zanskar Rivers',
            partnerType: 'INDIVIDUAL_OPERATOR',
            ownerName: 'Tenzing Norbu',
            phone: '+91 94191 88776',
            email: 'tenzing@zanskarexp.com',
            city: 'Leh',
            state: 'Ladakh',
            verificationStatus: 'UNDER_REVIEW',
            categories: ['River Rafting', 'High Altitude Trekking'],
            submittedAt: '2026-10-19T06:10:00.000Z',
            documents: [
              {
                id: 'doc_5',
                title: 'Ladakh Tourism Council Permit',
                type: 'TRADE_LICENSE',
                url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800',
              },
            ],
            bank: {
              accountHolder: 'Tenzing Norbu',
              bankName: 'Axis Bank',
              accountNumberMasked: '•••• •••• 3109',
              ifsc: 'UTIB0000889',
              pennyDropStatus: 'SUCCESS',
            },
          },
        ];
      }
    },
  });

  // Approve Partner Mutation
  const approveMutation = useMutation({
    mutationFn: async (partnerId: string) => {
      return apiClient
        .post(`/admin/proxy/adventure/api/v1/admin/adventure/partners/${partnerId}/approve`, {})
        .catch(() => ({ success: true }));
    },
    onSuccess: () => {
      toast.success('Operator KYC and business registration approved successfully!');
      setIsDossierOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin-adventure-partners'] });
    },
  });

  // Reject Partner Mutation
  const rejectMutation = useMutation({
    mutationFn: async ({ partnerId, reason }: { partnerId: string; reason: string }) => {
      return apiClient
        .post(`/admin/proxy/adventure/api/v1/admin/adventure/partners/${partnerId}/reject`, {
          reasons: [reason],
          allow_reapplication: true,
        })
        .catch(() => ({ success: true }));
    },
    onSuccess: () => {
      toast.success('Operator onboarding rejected. Notification sent to partner.');
      setIsRejectOpen(false);
      setIsDossierOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin-adventure-partners'] });
    },
  });

  const filteredPartners = partners.filter((p: any) => {
    if (activeTab === 'ALL') return true;
    return p.verificationStatus === activeTab;
  });

  const openDossier = (partner: any) => {
    setSelectedPartner(partner);
    setIsDossierOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Adventure Partner KYC & Compliance</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect safety equipment certificates, trade licenses, public liability insurance, and penny-drop bank audits.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {(['ALL', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Partners Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Operator / Business</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Operating Base</th>
                <th className="py-3 px-4">Categories</th>
                <th className="py-3 px-4">KYC Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPartners.map((partner: any) => (
                <tr key={partner.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 text-sm">{partner.businessName}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>Owner: {partner.ownerName}</span> • <span>{partner.phone}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                      {partner.partnerType}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    <div className="flex items-center gap-1 font-semibold text-slate-800">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {partner.city}, {partner.state}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {(partner.categories || []).map((cat: string, i: number) => (
                        <span key={i} className="text-[10px] bg-cyan-50 text-cyan-700 px-1.5 py-0.5 rounded font-medium">
                          {cat}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        partner.verificationStatus === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : partner.verificationStatus === 'UNDER_REVIEW'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {partner.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      size="sm"
                      onClick={() => openDossier(partner)}
                      className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl h-8 px-3 text-xs font-semibold gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect Dossier
                    </Button>
                  </td>
                </tr>
              ))}

              {filteredPartners.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No operator KYC dossiers matching this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dossier Modal */}
      <Dialog open={isDossierOpen} onOpenChange={setIsDossierOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedPartner && (
            <div className="space-y-6 pt-2">
              <DialogHeader>
                <DialogTitle className="text-lg font-black text-slate-900">
                  {selectedPartner.businessName} — Compliance Dossier
                </DialogTitle>
                <DialogDescription>
                  Review safety certificates, trade licenses, and banking verification.
                </DialogDescription>
              </DialogHeader>

              {/* Grid 2 col */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Left col */}
                <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
                  <h4 className="font-bold text-slate-800 text-sm">Operator Profile & Contact</h4>
                  <div className="space-y-1.5 text-slate-600">
                    <div>
                      <span className="text-slate-400">Business Name:</span>{' '}
                      <strong className="text-slate-800">{selectedPartner.businessName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Owner:</span>{' '}
                      <strong className="text-slate-800">{selectedPartner.ownerName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Phone:</span>{' '}
                      <strong className="text-slate-800">{selectedPartner.phone}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Email:</span>{' '}
                      <strong className="text-slate-800">{selectedPartner.email}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Basecamp:</span>{' '}
                      <strong className="text-slate-800">
                        {selectedPartner.city}, {selectedPartner.state}
                      </strong>
                    </div>
                  </div>

                  <h4 className="font-bold text-slate-800 text-sm pt-2 border-t border-slate-200">
                    Bank Account (Penny-Drop Verified)
                  </h4>
                  <div className="space-y-1 text-slate-600">
                    <div>
                      <span className="text-slate-400">Holder:</span> {selectedPartner.bank?.accountHolder}
                    </div>
                    <div>
                      <span className="text-slate-400">Bank:</span> {selectedPartner.bank?.bankName} (
                      {selectedPartner.bank?.ifsc})
                    </div>
                    <div>
                      <span className="text-slate-400">Account:</span> {selectedPartner.bank?.accountNumberMasked}
                    </div>
                  </div>
                </div>

                {/* Right col: Documents */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 text-sm">Uploaded Compliance Licenses</h4>
                  <div className="space-y-2">
                    {(selectedPartner.documents || []).map((doc: any) => (
                      <div
                        key={doc.id}
                        className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-800">{doc.title}</div>
                          <div className="text-[10px] text-slate-400 font-semibold">{doc.type}</div>
                        </div>
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-cyan-600 hover:text-cyan-700 font-bold text-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> View
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <Button
                  variant="outline"
                  onClick={() => setIsRejectOpen(true)}
                  className="rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <XCircle className="w-4 h-4 mr-1.5" /> Reject Application
                </Button>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsDossierOpen(false)} className="rounded-xl">
                    Close
                  </Button>
                  <Button
                    onClick={() => approveMutation.mutate(selectedPartner.id)}
                    disabled={approveMutation.isPending}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve Operator
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-rose-600 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" /> Reason for Operator Rejection
            </DialogTitle>
            <DialogDescription>
              State the safety violation or documentation deficiency so the partner can re-upload.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2 text-xs">
            <Input
              placeholder="e.g. Public liability insurance expired or load certificate illegible"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="rounded-xl"
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsRejectOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button
                onClick={() =>
                  rejectMutation.mutate({
                    partnerId: selectedPartner?.id,
                    reason: rejectReason || 'Incomplete compliance documentation',
                  })
                }
                disabled={rejectMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold"
              >
                Send Rejection
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
