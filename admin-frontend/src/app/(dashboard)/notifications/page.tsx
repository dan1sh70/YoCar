/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Bell, Send, CheckCircle2, AlertCircle, Users, Car, UserCheck } from 'lucide-react';

export default function NotificationsPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState<'ALL' | 'DRIVERS' | 'PASSENGERS'>('ALL');
  const [lastSentStats, setLastSentStats] = useState<{ count: number; title: string; target: string; time: string } | null>(null);

  const broadcastMutation = useMutation({
    mutationFn: async ({ title, body, target }: { title: string; body: string; target: string }) => {
      const res = await apiClient.post('/api/v1/admin/notifications/broadcast', {
        title,
        body,
        target,
      });
      return res.data?.data || res.data;
    },
    onSuccess: (data) => {
      const sentCount = data?.sent ?? 0;
      toast.success(`Broadcast sent successfully to ${sentCount} recipients!`);
      setLastSentStats({
        count: sentCount,
        title,
        target,
        time: new Date().toLocaleTimeString('en-IN'),
      });
      setTitle('');
      setBody('');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to dispatch broadcast notification');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error('Title and message body are required.');
      return;
    }
    broadcastMutation.mutate({ title, body, target });
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Notification Broadcasts <Bell className="w-6 h-6 text-blue-600" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Send real-time push alerts and emergency bulletins across mobile subscriber channels.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Broadcast Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Target Audience
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setTarget('ALL')}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-xs font-bold transition-all ${
                    target === 'ALL'
                      ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100/70'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  All Subscribers
                </button>
                <button
                  type="button"
                  onClick={() => setTarget('DRIVERS')}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-xs font-bold transition-all ${
                    target === 'DRIVERS'
                      ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100/70'
                  }`}
                >
                  <Car className="w-4 h-4" />
                  Fleet Drivers
                </button>
                <button
                  type="button"
                  onClick={() => setTarget('PASSENGERS')}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-xs font-bold transition-all ${
                    target === 'PASSENGERS'
                      ? 'border-blue-600 bg-blue-50/70 text-blue-700 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100/70'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  Passengers
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Notification Title
              </label>
              <Input
                placeholder="e.g. Monsoon Travel Advisory or Surge Bonus Announcement"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="text-xs h-10 border-slate-200 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Message Body
              </label>
              <Textarea
                placeholder="Write the broadcast message that will appear in passenger and driver notification centers..."
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                className="text-xs border-slate-200 rounded-xl"
              />
              <p className="text-[11px] text-slate-400">
                Messages are routed via Firebase Cloud Messaging (FCM) topic broadcast with internal secret authorization.
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                disabled={broadcastMutation.isPending || !title.trim() || !body.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md shadow-blue-500/20 gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                {broadcastMutation.isPending ? 'Broadcasting...' : 'Send Broadcast Now'}
              </Button>
            </div>
          </form>
        </div>

        {/* Sidebar Status & Preview */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Broadcast Policy
            </h3>
            <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
              <li>High-priority dispatch reaches all active device tokens immediately.</li>
              <li>Only send verified platform announcements and operational bulletins.</li>
              <li>Dispatched events are immutably logged for audit compliance.</li>
            </ul>
          </div>

          {lastSentStats && (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Last Broadcast Dispatched
              </div>
              <p className="text-xs font-semibold text-emerald-950 truncate">"{lastSentStats.title}"</p>
              <div className="flex items-center justify-between text-[11px] text-emerald-700 pt-1 border-t border-emerald-200/60">
                <span>Audience: {lastSentStats.target}</span>
                <span className="font-bold">{lastSentStats.count.toLocaleString()} sent</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
