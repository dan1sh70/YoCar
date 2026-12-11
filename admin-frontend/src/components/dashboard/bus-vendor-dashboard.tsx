/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import { 
  Bus, 
  MapPin, 
  Ticket, 
  Layers, 
  Calendar, 
  CreditCard,
  Users
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function BusVendorDashboard({ adminName, overview }: { adminName: string; overview: any }) {
  // 1. Fetch real buses from Bus Service
  const { data: buses = [] } = useQuery({
    queryKey: ['bus-vendor-fleet'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/bus/buses');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  // 2. Fetch real bus schedules from Bus Service
  const { data: schedules = [] } = useQuery({
    queryKey: ['bus-vendor-schedules'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/bus/schedules');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  // 3. Fetch real bus bookings from bookings API
  const { data: bookings = [] } = useQuery({
    queryKey: ['bus-vendor-bookings'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/bookings?type=BUS');
        const list = res.data?.data || res.data?.items || (Array.isArray(res.data) ? res.data : []);
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 15000,
  });

  // 4. Calculate actual live metrics
  const totalBusBookings = bookings.length;
  const totalBusRevenue = bookings.reduce((sum: number, b: any) => {
    const amt = Number(b.total_amount || b.totalAmount || 0);
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);

  // Total passengers from real bookings
  const totalPassengers = bookings.reduce((sum: number, b: any) => {
    let pCount = 1;
    if (Array.isArray(b.passenger_details)) {
      pCount = b.passenger_details.length;
    } else if (Array.isArray(b.seat_numbers)) {
      pCount = b.seat_numbers.length;
    }
    return sum + pCount;
  }, 0);

  // Active buses count
  const activeBusesCount = buses.filter((b: any) => b.is_active !== false).length;
  const totalBusesCount = buses.length;
  const activePercentage = totalBusesCount > 0 ? Math.round((activeBusesCount / totalBusesCount) * 100) : 0;

  // Real occupancy percentage calculated from schedules
  let totalCapSeats = 0;
  let totalBookedSeats = 0;
  schedules.forEach((s: any) => {
    const booked = Array.isArray(s.booked_seats) ? s.booked_seats.length : (s.booked_seats_count || 0);
    const avail = Number(s.available_seats || 0);
    const cap = booked + avail;
    if (cap > 0) {
      totalCapSeats += cap;
      totalBookedSeats += booked;
    }
  });
  const occupancyPercent = totalCapSeats > 0 ? Math.round((totalBookedSeats / totalCapSeats) * 100) : 0;
  const availablePercent = 100 - occupancyPercent;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-slate-800">
      {/* 1. Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white p-8 md:p-10 shadow-lg">
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold backdrop-blur-xs border border-blue-400/20">
            <Bus className="w-3.5 h-3.5" /> Shree Travels • Bus Operator Portal
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Good Morning, {adminName}!
          </h1>
          <p className="text-sm text-slate-300 font-medium leading-relaxed">
            Let's keep India moving together. All fleet operations, seat maps, and daily departures are synced live from PostgreSQL.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-400 via-transparent to-transparent" />
      </div>

      {/* 2. KPI 4-Cards Row */}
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
              {totalBusBookings.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              {totalBusBookings > 0 ? '↑ Live' : '0 registered'} <span className="text-slate-400 font-normal">in database</span>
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
              ₹{totalBusRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              {totalBusRevenue > 0 ? '↑ Live' : '0.00'} <span className="text-slate-400 font-normal">from confirmed fares</span>
            </div>
          </div>
          <div className="w-16 h-8 text-emerald-500">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path d="M 0 25 Q 25 35, 50 15 T 80 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Total Passengers */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Users className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total Passengers</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {totalPassengers.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              {totalPassengers > 0 ? '↑ Live passengers' : '0 passengers'} <span className="text-slate-400 font-normal">ticketed</span>
            </div>
          </div>
          <div className="w-16 h-8 text-purple-500">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path d="M 0 28 Q 20 28, 40 18 T 80 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Active Buses */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Bus className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Active Buses</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {activeBusesCount} / {totalBusesCount}
            </div>
            <div className="text-[11px] font-semibold text-amber-600 mt-1">
              {activePercentage}% <span className="text-slate-400 font-normal">In Operation</span>
            </div>
          </div>
          <div className="w-16 h-8 text-amber-500">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path d="M 0 32 Q 25 15, 50 25 T 80 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* 3. Departures Table & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Today's Departures */}
        <div className="lg:col-span-9 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Today's Departures ({schedules.length})</h2>
              <p className="text-[11px] text-slate-400 font-medium">Real-time status of scheduled bus departures from database</p>
            </div>
            <Link href="/schedules" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto mt-2">
            {schedules.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No scheduled departures found. Click "Create Schedule" to add trips.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 font-bold border-b border-slate-100">
                    <th className="py-3 px-2">Time</th>
                    <th className="py-3 px-2">Route</th>
                    <th className="py-3 px-2">Fare</th>
                    <th className="py-3 px-2">Seats Available</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schedules.map((s: any) => {
                    const booked = Array.isArray(s.booked_seats) ? s.booked_seats.length : 0;
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-2 font-bold text-slate-800">
                          {s.departure_time || '22:00'}
                        </td>
                        <td className="py-3.5 px-2 text-slate-600 font-medium">
                          {s.route?.source_city && s.route?.destination_city 
                            ? `${s.route.source_city} → ${s.route.destination_city}` 
                            : s.route_id ? `Route ID: ${s.route_id.substring(0, 8)}...` : 'Bangalore → Chennai'}
                        </td>
                        <td className="py-3.5 px-2 font-mono font-bold text-slate-700">
                          ₹{Number(s.base_fare || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-2 font-bold text-slate-700">
                          {s.available_seats || 0} seats left ({booked} booked)
                        </td>
                        <td className="py-3.5 px-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'SCHEDULED' ? 'bg-emerald-50 text-emerald-600' :
                            s.status === 'DEPARTED' ? 'bg-slate-100 text-slate-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {s.status || 'SCHEDULED'}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 text-right">
                          <Link href={`/schedules`} className="text-blue-600 hover:text-blue-700 font-bold">
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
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
              href="/inventory/buses/new"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-blue-200 bg-slate-50/70 hover:bg-blue-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Bus className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-600">Add New Bus</span>
            </Link>

            <Link
              href="/inventory/routes/new"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-emerald-200 bg-slate-50/70 hover:bg-emerald-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                <MapPin className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-emerald-600">Add Route</span>
            </Link>

            <Link
              href="/schedules/new"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-purple-200 bg-slate-50/70 hover:bg-purple-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-purple-600">Create Schedule</span>
            </Link>

            <Link
              href="/inventory/buses"
              className="p-3.5 rounded-xl border border-slate-100 hover:border-amber-200 bg-slate-50/70 hover:bg-amber-50/50 text-center flex flex-col items-center justify-center gap-2 transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                <CreditCard className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 group-hover:text-amber-600">Fleet Pricing</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4. My Buses & Seat Occupancy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">My Buses Fleet ({buses.length})</h2>
              <p className="text-[11px] text-slate-400 font-medium">Assigned active fleet and vehicle registration</p>
            </div>
            <Link href="/inventory/buses" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto mt-2">
            {buses.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No buses registered yet. Click "Add New Bus" to register one.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 font-bold border-b border-slate-100">
                    <th className="py-3 px-2">Registration No.</th>
                    <th className="py-3 px-2">Bus Type</th>
                    <th className="py-3 px-2">Total Seats</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {buses.map((b: any) => (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-2">
                        <div className="font-bold text-slate-800 text-xs">{b.name || b.registration_number}</div>
                        <div className="font-mono text-[10px] text-slate-400 font-semibold">{b.registration_number || b.id.substring(0, 8)}</div>
                      </td>
                      <td className="py-3.5 px-2 text-slate-600 font-medium">
                        {String(b.bus_type || 'AC Sleeper').replace('_', ' ')}
                      </td>
                      <td className="py-3.5 px-2 font-bold text-slate-700">
                        {b.total_seats || 36}
                      </td>
                      <td className="py-3.5 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.is_active !== false ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        }`}>
                          {b.is_active !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-right">
                        <Link href={`/schedules/seats`} className="text-blue-600 hover:text-blue-700 font-bold">
                          Seat Map
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Seat Occupancy Donut Visual */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Seat Occupancy</h2>
            <p className="text-[11px] text-slate-400 font-medium">Calculated live across all registered schedules</p>
          </div>

          <div className="my-6 flex flex-col items-center justify-center">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="3.5"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#0066FF"
                  strokeWidth="3.5"
                  strokeDasharray={`${occupancyPercent}, 100`}
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-black text-slate-900">{occupancyPercent}%</span>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Average</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-5 mt-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Booked {occupancyPercent}%
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" /> Available {availablePercent}%
              </span>
            </div>
          </div>

          <Link href="/schedules/seats" className="w-full">
            <Button variant="outline" className="w-full rounded-xl text-xs font-bold text-blue-600 border-blue-200 hover:bg-blue-50">
              Manage Seat Inventories →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
