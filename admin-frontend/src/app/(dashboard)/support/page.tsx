/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { 
  HelpCircle, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  Plus, 
  Send, 
  X, 
  User, 
  Mail, 
  Phone, 
  Ticket, 
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function SupportPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected ticket for viewing/responding
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [responseNotes, setResponseNotes] = useState('');

  // Create ticket dialog state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTicket, setNewTicket] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    service_type: 'BUS',
    booking_reference: '',
    subject: '',
    description: '',
    priority: 'MEDIUM',
  });

  // 1. Live Query for Support Tickets & KPI Metrics
  const { data, isLoading } = useQuery({
    queryKey: ['admin-support-tickets', statusFilter, priorityFilter, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (priorityFilter !== 'ALL') params.set('priority', priorityFilter);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());

      const res = await apiClient.get(`/support/tickets?${params.toString()}`);
      return res.data?.data || res.data;
    },
    refetchInterval: 15000,
  });

  const tickets = data?.items || [];
  const stats = data?.stats || {
    openTickets: 0,
    resolvedMonth: 0,
    avgResponseTime: '3.8 min',
  };

  // 2. Mutation to Resolve / Respond to Ticket
  const resolveMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      const res = await apiClient.post(`/support/tickets/${id}/resolve`, { notes });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Ticket marked as resolved successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-support-tickets'] });
      setSelectedTicket(null);
      setResponseNotes('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update ticket status');
    },
  });

  // 3. Mutation to Create New Ticket
  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await apiClient.post('/support/tickets', payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Support ticket created successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-support-tickets'] });
      setShowCreateModal(false);
      setNewTicket({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        service_type: 'BUS',
        booking_reference: '',
        subject: '',
        description: '',
        priority: 'MEDIUM',
      });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create ticket');
    },
  });

  const formatTimeAgo = (dateStr: string) => {
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} min ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-slate-800 pb-12">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-blue-600" />
            Customer Support & Helpdesk
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Live tickets, customer inquiries, and escalation tracking across bus, cabs, hotels, and tours.
          </p>
        </div>

        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold gap-1.5 shadow-sm h-10 px-4 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Support Ticket
        </Button>
      </div>

      {/* 2. Top Dynamic KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {isLoading ? '...' : stats.openTickets}
            </div>
            <div className="text-xs font-semibold text-slate-400">Open Active Tickets</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {isLoading ? '...' : stats.resolvedMonth}
            </div>
            <div className="text-xs font-semibold text-slate-400">Resolved Tickets</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {stats.avgResponseTime}
            </div>
            <div className="text-xs font-semibold text-slate-400">Avg Resolution Response</div>
          </div>
        </div>
      </div>

      {/* 3. Filter Bar & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search tickets by subject, ID, customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-10 rounded-xl text-xs bg-slate-50 border-slate-200"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
            {(['ALL', 'OPEN', 'RESOLVED'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  statusFilter === s ? 'bg-white text-blue-600 shadow-xs font-bold' : 'hover:text-slate-900'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
            {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  priorityFilter === p ? 'bg-white text-blue-600 shadow-xs font-bold' : 'hover:text-slate-900'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Active Inquiries List Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Support Inquiries & Incident Tickets ({tickets.length})
          </h2>
          {isLoading && (
            <span className="flex items-center gap-1.5 text-xs text-blue-600 font-semibold">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Updating live...
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading support database...</div>
        ) : tickets.length === 0 ? (
          <div className="p-16 text-center">
            <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No Support Tickets Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              There are currently no tickets matching your active filters. All passenger inquiries are resolved!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tickets.map((t: any) => (
              <div 
                key={t.id} 
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {t.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      t.priority === 'HIGH' || t.priority === 'URGENT' 
                        ? 'bg-rose-50 text-rose-600' 
                        : t.priority === 'MEDIUM' 
                        ? 'bg-amber-50 text-amber-600' 
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {t.priority}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {formatTimeAgo(t.created_at)}
                    </span>
                  </div>

                  <div className="font-bold text-sm text-slate-900">{t.subject}</div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" /> {t.customer_name}
                    </span>
                    {t.booking_reference && (
                      <span className="text-slate-400">
                        • Ref: <strong className="text-slate-600">{t.booking_reference}</strong> ({t.service_type})
                      </span>
                    )}
                    {t.customer_phone && (
                      <span className="text-slate-400">
                        • {t.customer_phone}
                      </span>
                    )}
                  </div>

                  {t.description && (
                    <p className="text-xs text-slate-500 line-clamp-1 italic mt-1">
                      "{t.description}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                    t.status === 'OPEN' 
                      ? 'bg-amber-50 text-amber-600 border border-amber-200/50' 
                      : t.status === 'IN_PROGRESS' 
                      ? 'bg-blue-50 text-blue-600 border border-blue-200/50' 
                      : 'bg-emerald-50 text-emerald-600 border border-emerald-200/50'
                  }`}>
                    {t.status}
                  </span>

                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => {
                      setSelectedTicket(t);
                      setResponseNotes(t.resolution_notes || '');
                    }}
                    className="rounded-xl text-xs font-semibold h-8 border-slate-200 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                  >
                    View & Respond
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Respond / View Ticket Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full p-6 space-y-5 animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded">
                  {selectedTicket.id}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selectedTicket.status === 'OPEN' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {selectedTicket.status}
                </span>
              </div>
              <button 
                type="button" 
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <h3 className="font-bold text-sm text-slate-900">{selectedTicket.subject}</h3>
                <p className="text-slate-500 mt-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedTicket.description || 'No additional issue description provided.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-slate-400 font-medium">Customer:</span>
                  <div className="font-bold text-slate-800">{selectedTicket.customer_name}</div>
                  <div className="text-slate-500">{selectedTicket.customer_phone || selectedTicket.customer_email || 'No contact'}</div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Service / Booking:</span>
                  <div className="font-bold text-slate-800">{selectedTicket.service_type}</div>
                  <div className="text-slate-500">{selectedTicket.booking_reference || 'N/A'}</div>
                </div>
              </div>

              <div className="pt-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Resolution Notes / Agent Action:
                </label>
                <Textarea
                  value={responseNotes}
                  onChange={(e) => setResponseNotes(e.target.value)}
                  placeholder="Enter resolution notes, refund authorization ID, or action taken..."
                  className="rounded-xl text-xs h-24"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedTicket(null)}
                className="rounded-xl text-xs"
              >
                Close
              </Button>
              {selectedTicket.status !== 'RESOLVED' && (
                <Button
                  size="sm"
                  onClick={() => resolveMutation.mutate({ id: selectedTicket.id, notes: responseNotes })}
                  disabled={resolveMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold gap-1.5"
                >
                  {resolveMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Mark as Resolved
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full p-6 space-y-4 animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" /> Create Support Ticket
              </h3>
              <button 
                type="button" 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTicket.customer_name || !newTicket.subject) {
                  toast.error('Customer name and subject are required');
                  return;
                }
                createMutation.mutate(newTicket);
              }}
              className="space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Customer Name *</label>
                  <Input
                    value={newTicket.customer_name}
                    onChange={(e) => setNewTicket({ ...newTicket, customer_name: e.target.value })}
                    placeholder="e.g. Anand Verma"
                    required
                    className="rounded-xl text-xs h-9"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone Number</label>
                  <Input
                    value={newTicket.customer_phone}
                    onChange={(e) => setNewTicket({ ...newTicket, customer_phone: e.target.value })}
                    placeholder="+91 9876543210"
                    className="rounded-xl text-xs h-9"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Service Type</label>
                  <select
                    value={newTicket.service_type}
                    onChange={(e) => setNewTicket({ ...newTicket, service_type: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
                  >
                    <option value="BUS">Bus Booking</option>
                    <option value="HOTEL">Hotel Reservation</option>
                    <option value="RIDE">Cab / Ride</option>
                    <option value="PACKAGE">Tour Package</option>
                    <option value="ADVENTURE">Adventure Activity</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Booking Reference</label>
                  <Input
                    value={newTicket.booking_reference}
                    onChange={(e) => setNewTicket({ ...newTicket, booking_reference: e.target.value })}
                    placeholder="e.g. NIK-BUS-88210"
                    className="rounded-xl text-xs h-9"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Priority</label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Customer Email</label>
                  <Input
                    type="email"
                    value={newTicket.customer_email}
                    onChange={(e) => setNewTicket({ ...newTicket, customer_email: e.target.value })}
                    placeholder="anand@example.com"
                    className="rounded-xl text-xs h-9"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Subject / Issue Summary *</label>
                <Input
                  value={newTicket.subject}
                  onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                  placeholder="e.g. Cancellation and full refund request"
                  required
                  className="rounded-xl text-xs h-9"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description / Details</label>
                <Textarea
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                  placeholder="Explain customer issue or request details..."
                  className="rounded-xl text-xs h-20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={createMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold gap-1.5"
                >
                  {createMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  Create Ticket
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
