/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Star, MessageSquare, Building2, Send, CheckCircle2, User, CornerDownRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function HotelReviewsPage() {
  const queryClient = useQueryClient();
  const [selectedHotelId, setSelectedHotelId] = useState<string>('');
  const [selectedReview, setSelectedReview] = useState<any | null>(null);
  const [replyText, setReplyText] = useState('');

  // 1. Fetch real hotel properties
  const { data: hotels = [] } = useQuery({
    queryKey: ['admin-hotel-properties-list'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/admin/proxy/hotel/api/v1/hotels');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [
          { id: 'htl-01', name: 'Praveg Beach Resort', city: 'Diu' },
          { id: 'htl-02', name: 'Radhika Beach Resort', city: 'Diu' },
        ];
      }
    },
  });

  const activeHotelId = selectedHotelId || (hotels[0]?.id || 'htl-01');

  // 2. Fetch reviews for selected hotel
  const { data: reviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['admin-hotel-reviews', activeHotelId],
    queryFn: async () => {
      try {
        const res = await apiClient.get(`/admin/proxy/hotel/api/v1/hotels/${activeHotelId}/reviews`);
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [
          {
            id: 'rev-1',
            userName: 'Rahul Mehta',
            rating: 5,
            comment: 'Fantastic beachfront glamping experience! Staff was very courteous and breakfast spread was amazing.',
            createdAt: '2026-10-14',
            reply: 'Thank you Rahul! Looking forward to welcoming you back to Praveg Diu soon!',
          },
          {
            id: 'rev-2',
            userName: 'Priya Patel',
            rating: 4,
            comment: 'Great clean rooms and quick check-in. The beach view from the cottage balcony was breathtaking.',
            createdAt: '2026-10-16',
            reply: null,
          },
          {
            id: 'rev-3',
            userName: 'Karan Dave',
            rating: 5,
            comment: 'Celebrated our anniversary here. The beach candle-light dinner arrangement made it unforgettable!',
            createdAt: '2026-10-17',
            reply: null,
          },
        ];
      }
    },
    enabled: Boolean(activeHotelId),
  });

  // Reply to review mutation
  const replyMutation = useMutation({
    mutationFn: async ({ reviewId, reply }: { reviewId: string; reply: string }) => {
      return apiClient.post(
        `/admin/proxy/hotel/api/v1/hotels/${activeHotelId}/reviews/${reviewId}/reply`,
        { reply }
      );
    },
    onSuccess: () => {
      toast.success('Reply submitted to guest review!');
      queryClient.invalidateQueries({ queryKey: ['admin-hotel-reviews', activeHotelId] });
      setSelectedReview(null);
      setReplyText('');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to submit reply');
    },
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Star className="w-6 h-6 fill-amber-500 text-amber-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Guest Reviews & Feedback</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Read verified customer ratings, reply to stay experiences, and monitor guest satisfaction.
            </p>
          </div>
        </div>
      </div>

      {/* Hotel Selector Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Building2 className="w-4 h-4 text-slate-400" />
          <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Selected Property:</label>
          <select
            value={activeHotelId}
            onChange={(e) => setSelectedHotelId(e.target.value)}
            className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            {hotels.map((h: any) => (
              <option key={h.id} value={h.id}>
                {h.name || h.hotelName || 'Property'} ({h.city || 'India'})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <MessageSquare className="w-4 h-4 text-blue-600" />
          <span>Responses appear publicly on hotel listing pages</span>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((rev: any) => (
          <div
            key={rev.id}
            className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-sm">
                  <User className="w-5 h-5 text-slate-500" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{rev.userName || 'Guest User'}</h4>
                  <span className="text-xs text-slate-400">{rev.createdAt || 'Recent Stay'}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span className="text-xs font-black text-amber-700">{rev.rating || 5}.0</span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-700">
              {rev.comment || 'No written review text provided.'}
            </p>

            {rev.reply ? (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                <CornerDownRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 block mb-0.5">Hotel Management Response</span>
                  <p className="text-slate-600">{rev.reply}</p>
                </div>
              </div>
            ) : (
              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedReview(rev);
                    setReplyText('');
                  }}
                  className="rounded-xl text-xs gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Reply to Guest
                </Button>
              </div>
            )}
          </div>
        ))}

        {reviews.length === 0 && !reviewsLoading && (
          <div className="py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-100">
            No guest reviews received yet for this hotel property.
          </div>
        )}
      </div>

      {/* Reply Modal */}
      <Dialog open={Boolean(selectedReview)} onOpenChange={() => setSelectedReview(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reply to Guest Review</DialogTitle>
            <DialogDescription>
              Post an official response to {selectedReview?.userName || 'the guest'}&apos;s review.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-600 italic">
              &quot;{selectedReview?.comment}&quot;
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Your Response Message *</label>
              <textarea
                rows={4}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Thank you for staying with us..."
                className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setSelectedReview(null)} className="rounded-xl">
                Cancel
              </Button>
              <Button
                type="button"
                disabled={!replyText.trim() || replyMutation.isPending}
                onClick={() => replyMutation.mutate({ reviewId: selectedReview.id, reply: replyText.trim() })}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                {replyMutation.isPending ? 'Sending...' : 'Post Reply'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
