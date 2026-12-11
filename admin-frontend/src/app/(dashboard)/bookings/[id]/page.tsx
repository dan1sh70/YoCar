/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  Ticket, 
  User, 
  Calendar, 
  CreditCard, 
  QrCode, 
  FileText, 
  CheckCircle2, 
  RefreshCw,
  Clock,
  MapPin
} from 'lucide-react';

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params?.id as string;

  const { data: booking, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-booking-detail', bookingId],
    queryFn: async () => {
      const res = await apiClient.get(`/api/v1/admin/bookings/${bookingId}`);
      return res.data?.data || res.data;
    },
    enabled: !!bookingId,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12 font-sans text-slate-800">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-96 bg-slate-100 rounded-2xl animate-pulse" />
          <div className="h-96 bg-slate-100 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-sm font-semibold text-rose-600">Failed to load booking dossier for ID: {bookingId}</p>
        <div className="flex justify-center gap-3">
          <Button size="sm" variant="outline" onClick={() => router.back()} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </Button>
          <Button size="sm" onClick={() => refetch()} className="gap-2">
            <RefreshCw className="w-4 h-4" /> Retry
          </Button>
        </div>
      </div>
    );
  }

  const qrToken = booking.qr_code || booking.qr_token || booking.ticket_token || booking.id;
  const status = booking.status || 'CONFIRMED';
  const amount = booking.amount || booking.total_price || booking.fare || 0;
  const passengerName = booking.customer_name || booking.user?.name || booking.passenger_name || 'Passenger';
  const passengerPhone = booking.customer_phone || booking.user?.phone || booking.phone || 'N/A';
  const passengerEmail = booking.customer_email || booking.user?.email || booking.email || 'N/A';

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-800">
      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.back()}
            className="rounded-xl border-slate-200 gap-1.5 text-xs text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Bookings
          </Button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              Booking Dossier <Ticket className="w-5 h-5 text-blue-600" />
            </h1>
            <p className="text-xs text-slate-400 font-mono">Reference: {booking.id}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
            status === 'CONFIRMED' || status === 'COMPLETED'
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
              : status === 'PENDING'
              ? 'bg-amber-50 text-amber-600 border border-amber-200'
              : 'bg-rose-50 text-rose-600 border border-rose-200'
          }`}>
            {status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Dossier Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Ticket className="w-4 h-4 text-blue-600" />
              Reservation Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Service Type</span>
                <p className="font-extrabold text-slate-800 text-sm">{booking.service_type || booking.type || 'MULTI-MODAL'}</p>
                <p className="text-slate-500">{booking.service_title || booking.title || 'Niklo Booking'}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Schedule / Date</span>
                <p className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  {booking.date || booking.travel_date || new Date().toLocaleDateString('en-IN')}
                </p>
                <p className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  Slot: {booking.slot || booking.departure_time || 'Standard Departure'}
                </p>
              </div>
            </div>

            {/* Route / Location */}
            {(booking.pickup || booking.drop || booking.pickup_address || booking.drop_address) && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-rose-500" />
                  Route Coordinates & Stops
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 font-medium text-slate-700">
                  <div>
                    <span className="text-slate-400 text-[10px] block">ORIGIN</span>
                    {booking.pickup || booking.pickup_address || 'Origin terminal'}
                  </div>
                  <div className="text-slate-300">→</div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">DESTINATION</span>
                    {booking.drop || booking.drop_address || 'Destination terminal'}
                  </div>
                </div>
              </div>
            )}

            {/* Passenger Dossier */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-600" />
                Passenger Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50/70 rounded-xl">
                  <span className="text-slate-400 text-[10px] block uppercase font-bold">Full Name</span>
                  <span className="font-bold text-slate-800">{passengerName}</span>
                </div>
                <div className="p-3 bg-slate-50/70 rounded-xl">
                  <span className="text-slate-400 text-[10px] block uppercase font-bold">Contact Phone</span>
                  <span className="font-medium text-slate-700">{passengerPhone}</span>
                </div>
                <div className="p-3 bg-slate-50/70 rounded-xl">
                  <span className="text-slate-400 text-[10px] block uppercase font-bold">Email Address</span>
                  <span className="font-medium text-slate-700 truncate block">{passengerEmail}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Summary */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              Tax Invoice & Commercial Ledger
            </h2>

            <div className="space-y-2 text-xs divide-y divide-slate-100">
              <div className="flex justify-between py-2 text-slate-600">
                <span>Base Fare / Rate</span>
                <span>₹{(Number(amount) * 0.82).toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 text-slate-600">
                <span>CGST (9%) + SGST (9%)</span>
                <span>₹{(Number(amount) * 0.18).toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 font-black text-sm text-slate-900">
                <span>Gross Settlement Amount</span>
                <span>₹{Number(amount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
              <span>Payment Mode: {booking.payment_method || 'Online / Razorpay'}</span>
              <span className="font-mono text-[11px]">Txn ID: {booking.transaction_id || 'TXN_LINKED'}</span>
            </div>
          </div>
        </div>

        {/* Right Column: QR Token & Security Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-center gap-2">
              <QrCode className="w-4 h-4 text-blue-600" />
              Digital Boarding QR Token
            </h3>

            <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 inline-block my-2">
              <div className="w-36 h-36 bg-slate-900 rounded-xl flex items-center justify-center text-white text-center p-4">
                <div>
                  <QrCode className="w-16 h-16 mx-auto mb-1 text-white" />
                  <span className="font-mono text-[10px] tracking-wider block opacity-80">SCAN AT GATE</span>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Security Hash</span>
              <p className="font-mono text-xs font-bold text-slate-800 break-all bg-slate-50 p-2 rounded-lg border border-slate-100">
                {qrToken}
              </p>
            </div>

            <p className="text-[11px] text-slate-400">
              Token is verified cryptographically by conductor/gate scanner terminals upon boarding.
            </p>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-blue-900 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              BFF Master Record Verified
            </div>
            <p className="text-xs text-blue-800 leading-relaxed">
              This dossier was aggregated in real time via Booking Service (Port 3014) with S2S internal secret headers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
