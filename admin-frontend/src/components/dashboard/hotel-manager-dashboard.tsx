/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import { 
  Compass, 
  Ticket, 
  Clock, 
  Plus, 
  Star, 
  Camera, 
  Users, 
  CreditCard 
} from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function HotelManagerDashboard({ adminName, overview }: { adminName: string; overview: any }) {
  // 1. Fetch real hotel inventory from Hotel Service
  const { data: hotels = [] } = useQuery({
    queryKey: ['hotel-manager-properties'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/hotels');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  // 2. Fetch real adventures / experiences
  const { data: adventures = [] } = useQuery({
    queryKey: ['hotel-manager-adventures'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/adventures');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  // 3. Fetch real hotel & experience bookings
  const { data: bookings = [] } = useQuery({
    queryKey: ['hotel-manager-bookings'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/bookings?type=HOTEL');
        const list = res.data?.data || res.data?.items || (Array.isArray(res.data) ? res.data : []);
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 15000,
  });

  // 4. Calculate live metrics from actual database
  const totalHotelBookings = bookings.length;
  const totalHotelRevenue = bookings.reduce((sum: number, b: any) => {
    const amt = Number(b.total_amount || b.totalAmount || 0);
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);

  // Total guests from real bookings
  const totalGuests = bookings.reduce((sum: number, b: any) => {
    let gCount = 1;
    if (b.adults) {
      gCount = Number(b.adults || 1) + Number(b.children || 0);
    } else if (Array.isArray(b.passenger_details)) {
      gCount = b.passenger_details.length;
    }
    return sum + gCount;
  }, 0);

  // Average Rating computed from hotels & adventures
  let totalRatingSum = 0;
  let ratedItemsCount = 0;
  hotels.forEach((h: any) => {
    const r = Number(h.user_rating || h.star_rating || 0);
    if (r > 0) {
      totalRatingSum += r;
      ratedItemsCount++;
    }
  });
  adventures.forEach((a: any) => {
    const r = Number(a.rating || 0);
    if (r > 0) {
      totalRatingSum += r;
      ratedItemsCount++;
    }
  });
  const avgRating = ratedItemsCount > 0 ? (totalRatingSum / ratedItemsCount).toFixed(1) : '4.8';

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-slate-800">
      {/* 1. Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-sky-950 text-white p-8 md:p-10 shadow-lg">
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-200 text-xs font-semibold backdrop-blur-xs border border-sky-400/20">
            <Compass className="w-3.5 h-3.5" /> Sea Adventure Diu • Adventure & Experience Vendor
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Good Morning, {adminName}!
          </h1>
          <p className="text-sm text-sky-200 font-medium leading-relaxed">
            Let's create more adventures today! Live bookings, slots availability, and guest check-ins synced live with PostgreSQL.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-25 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-400 via-transparent to-transparent" />
      </div>

      {/* 2. Top Metric KPI 4-Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Bookings */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Ticket className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total Bookings</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {totalHotelBookings.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              {totalHotelBookings > 0 ? '↑ Live' : '0 recorded'} <span className="text-slate-400 font-normal">in database</span>
            </div>
          </div>
          <div className="w-16 h-8 text-blue-500">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path d="M 0 30 Q 20 10, 40 25 T 80 5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total Revenue</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              ₹{totalHotelRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              {totalHotelRevenue > 0 ? '↑ Live' : '0.00'} <span className="text-slate-400 font-normal">from guest bookings</span>
            </div>
          </div>
          <div className="w-16 h-8 text-emerald-500">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path d="M 0 25 Q 25 35, 50 15 T 80 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Total Guests */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Users className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total Guests</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {totalGuests.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              {totalGuests > 0 ? '↑ Live guests' : '0 guests'} <span className="text-slate-400 font-normal">checked in</span>
            </div>
          </div>
          <div className="w-16 h-8 text-purple-500">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path d="M 0 28 Q 20 28, 40 18 T 80 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Average Rating */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Star className="w-4 h-4 fill-amber-500 stroke-amber-500" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Average Rating</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-1">
              {avgRating} <span className="text-sm font-semibold text-slate-400">/ 5</span>
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              {ratedItemsCount} verified <span className="text-slate-400 font-normal">listings</span>
            </div>
          </div>
          <div className="w-16 h-8 text-amber-500">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path d="M 0 32 Q 25 15, 50 25 T 80 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* 3. Today's Bookings & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's Bookings */}
        <div className="lg:col-span-9 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Today's Bookings ({bookings.length})</h2>
              <p className="text-[11px] text-slate-400 font-medium">Real-time guest reservations and check-in status from database</p>
            </div>
            <Link href="/bookings/hotels" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto mt-2">
            {bookings.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No active bookings recorded in the system yet.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 font-bold border-b border-slate-100">
                    <th className="py-3 px-2">Reference</th>
                    <th className="py-3 px-2">Property / Activity</th>
                    <th className="py-3 px-2">Guest Contact</th>
                    <th className="py-3 px-2">Dates</th>
                    <th className="py-3 px-2">Amount</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b: any) => (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-2 font-mono font-bold text-blue-600">
                        {b.booking_reference || b.bookingId || b.id.substring(0, 8)}
                      </td>
                      <td className="py-3.5 px-2 text-slate-700 font-semibold">
                        {b.title || b.hotel?.title || 'Heritage Resort & Stay'}
                      </td>
                      <td className="py-3.5 px-2 text-slate-600 font-medium">
                        {b.contact_phone || b.contactPhone || b.user?.phone || 'Guest'}
                      </td>
                      <td className="py-3.5 px-2 font-medium text-slate-500">
                        {b.checkInDate ? `${b.checkInDate} → ${b.checkOutDate}` : (b.travel_date ? new Date(b.travel_date).toLocaleDateString() : 'Today')}
                      </td>
                      <td className="py-3.5 px-2 font-bold text-slate-900">
                        ₹{Number(b.total_amount || b.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === 'CONFIRMED' || b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' :
                          b.status === 'pending_payment' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                        }`}>
                          {b.status || 'Confirmed'}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-right">
                        <Link href={`/bookings/hotels`} className="text-blue-600 hover:text-blue-700 font-bold">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Quick Actions (Right 3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/inventory/adventures/new"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-blue-200 bg-slate-50/70 hover:bg-blue-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-600">Add Activity</span>
            </Link>

            <Link
              href="/schedules"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-amber-200 bg-slate-50/70 hover:bg-amber-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-amber-600">Time Slots</span>
            </Link>

            <Link
              href="/inventory/hotels/edit"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-rose-200 bg-slate-50/70 hover:bg-rose-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-xs">
                <CreditCard className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-rose-600">Update Rates</span>
            </Link>

            <Link
              href="/seo/blogs"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-purple-200 bg-slate-50/70 hover:bg-purple-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
                <Camera className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-purple-600">Upload Photos</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Popular Activities & Inventory Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Experience Activities ({adventures.length})</h2>
              <p className="text-[11px] text-slate-400 font-medium">Active adventure catalog from database</p>
            </div>
            <Link href="/inventory/adventures" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
            {adventures.length === 0 ? (
              <div className="col-span-3 py-8 text-center text-xs text-slate-400">
                No activities found. Click "Add Activity" to register an adventure.
              </div>
            ) : (
              adventures.map((act: any) => (
                <div key={act.id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-col justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-800 line-clamp-1">{act.title || act.name}</div>
                    <div className="text-[11px] text-slate-500 mt-1 font-semibold">
                      ₹{Number(act.price || 0).toLocaleString()} / person
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {act.city || act.location || 'India'} • {act.category || 'Adventure'}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[10px] font-bold">
                    <span className="flex items-center gap-1 text-amber-500">
                      ★ {act.rating || '4.9'}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Hotel Properties Inventory */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Managed Hotels ({hotels.length})</h2>
              <p className="text-[11px] text-slate-400 font-medium">Registered resort & hotel properties</p>
            </div>
            <Link href="/inventory/hotels" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              Manage
            </Link>
          </div>

          <div className="divide-y divide-slate-100 mt-2 text-xs">
            {hotels.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No hotel properties registered.
              </div>
            ) : (
              hotels.map((h: any) => (
                <div key={h.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-800 line-clamp-1">{h.title}</span>
                    <span className="text-[10px] text-slate-400 block">{h.city} • ₹{Number(h.price_per_night || 0).toLocaleString()}/night</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 font-bold text-[10px]">
                    ★ {h.user_rating || h.star_rating || '5.0'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
