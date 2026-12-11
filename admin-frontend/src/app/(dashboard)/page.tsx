/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Store,
  ChevronDown,
  Bus,
  Car,
  Building2,
  Compass,
  Package,
  Plus,
  Send,
  BarChart2,
  Wallet,
  Bell,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useTopbar } from '@/context/topbar-context';
import { BusVendorDashboard } from '@/components/dashboard/bus-vendor-dashboard';
import { HotelManagerDashboard } from '@/components/dashboard/hotel-manager-dashboard';

export default function DashboardPage() {
  const { dateRange } = useTopbar();

  // Map topbar dateRange to internal period keys
  const period: 'Last 14 Days' | 'Last 30 Days' | 'This Month' =
    dateRange === 'Last 7 Days' || dateRange === '01 Oct 2026 - 14 Oct 2026' || dateRange === 'Last 14 Days'
      ? 'Last 14 Days'
      : dateRange === 'This Month'
      ? 'This Month'
      : 'Last 30 Days';

  const [revenuePeriod, setRevenuePeriod] = useState<'This Month' | 'Last 30 Days'>('This Month');

  // 1. Admin Profile Query (Greeting)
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
  });

  // 2. Overview Metrics Query
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['admin-analytics-overview', period],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/analytics/overview');
        return res.data?.data || res.data;
      } catch {
        return null;
      }
    },
    refetchInterval: 30000,
  });

  // 3. Bookings Series Query (LineChart)
  const { data: bookingsSeries = [] } = useQuery({
    queryKey: ['admin-analytics-bookings-series', period],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/analytics/bookings?period=14d');
        const list = res.data?.data || res.data;
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
  });

  // 4. Revenue Series Query (BarChart)
  const { data: revenueSeries = [] } = useQuery({
    queryKey: ['admin-analytics-revenue-series', revenuePeriod],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/analytics/revenue?period=30d');
        const list = res.data?.data || res.data;
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
  });

  // 5. Top Destinations Query
  const { data: topDestinations = [] } = useQuery({
    queryKey: ['admin-top-destinations'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/analytics/top-destinations');
        const list = res.data?.data || res.data;
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
  });

  // 6. Recent Bookings Feed Query
  const { data: recentBookings = [] } = useQuery({
    queryKey: ['admin-recent-bookings-feed'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/bookings?limit=5');
        const list = res.data?.data || res.data?.items || (Array.isArray(res.data) ? res.data : []);
        return list;
      } catch {
        return [];
      }
    },
    refetchInterval: 15000,
  });

  // 7. Recent Users Query
  const { data: recentUsers = [] } = useQuery({
    queryKey: ['admin-recent-users-feed'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/users?limit=4');
        const list = res.data?.data || res.data?.items || (Array.isArray(res.data) ? res.data : []);
        return list;
      } catch {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  // 8. Top Vendors Query
  const { data: topVendors = [] } = useQuery({
    queryKey: ['admin-top-vendors-feed'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/vendors');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list.slice(0, 5) : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  // 9. System Health Query
  const { data: systemHealth = [] } = useQuery({
    queryKey: ['admin-system-health'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/system/health');
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 20000,
  });

  // Compute Donut Service Share from real bookings
  const serviceCounts = recentBookings.reduce((acc: Record<string, number>, b: any) => {
    const type = (b.booking_type || b.bookingType || 'Bus').toUpperCase();
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const totalShareCount = (Object.values(serviceCounts) as number[]).reduce((a: number, b: number) => a + b, 0);
  const serviceShareData = totalShareCount > 0 ? [
    { name: 'Bus', value: Math.round(((serviceCounts['BUS'] || 0) / totalShareCount) * 100), color: '#0066FF' },
    { name: 'Cabs', value: Math.round(((serviceCounts['RIDE'] || serviceCounts['CAB'] || 0) / totalShareCount) * 100), color: '#10B981' },
    { name: 'Hotels', value: Math.round(((serviceCounts['HOTEL'] || 0) / totalShareCount) * 100), color: '#8B5CF6' },
    { name: 'Packages', value: Math.round(((serviceCounts['PACKAGE'] || 0) / totalShareCount) * 100), color: '#F59E0B' },
    { name: 'Adventures', value: Math.round(((serviceCounts['ADVENTURE'] || 0) / totalShareCount) * 100), color: '#EC4899' },
  ].filter(s => s.value > 0) : [];

  const adminName = profile?.name || 'Admin';
  const roleName = (profile?.role?.name || '').toLowerCase();
  const isBusVendor = roleName.includes('bus');
  const isHotelVendor = roleName.includes('hotel');

  if (isBusVendor) {
    return <BusVendorDashboard adminName={adminName} overview={overview} />;
  }

  if (isHotelVendor) {
    return <HotelManagerDashboard adminName={adminName} overview={overview} />;
  }

  const totalBookingsFormatted = Number(overview?.totalBookings ?? 0).toLocaleString();
  const totalRevenueFormatted = `₹${Number(overview?.totalRevenue ?? 0).toLocaleString()}`;
  const totalUsersFormatted = Number(overview?.totalUsers ?? 0).toLocaleString();
  const activeVendorsFormatted = Number(overview?.activeVendors ?? 0).toLocaleString();

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-slate-800">
      {/* 1. Greeting Banner */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          Good Morning, {adminName}! <span className="text-xl">☀️</span>
        </h1>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Here's what's happening with Niklo today.
        </p>
      </div>

      {/* 2. Top Metric KPI 4-Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Bookings */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total Bookings</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {overviewLoading ? '...' : totalBookingsFormatted}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              ↑ {overview?.growth?.bookings ?? '0%'} <span className="text-slate-400 font-normal">vs last period</span>
            </div>
          </div>
          <div className="w-20 h-10">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path
                d="M 0 30 Q 20 10, 40 25 T 80 5"
                fill="none"
                stroke="#0066FF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <IndianRupee className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total Revenue</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {overviewLoading ? '...' : totalRevenueFormatted}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              ↑ {overview?.growth?.revenue ?? '0%'} <span className="text-slate-400 font-normal">vs last period</span>
            </div>
          </div>
          <div className="w-20 h-10">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path
                d="M 0 25 Q 25 35, 50 15 T 80 10"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Total Users */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-blue-50/80 text-blue-600 flex items-center justify-center">
                <Users className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Total Users</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {overviewLoading ? '...' : totalUsersFormatted}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              ↑ {overview?.growth?.users ?? '0%'} <span className="text-slate-400 font-normal">vs last period</span>
            </div>
          </div>
          <div className="w-20 h-10">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path
                d="M 0 28 Q 20 28, 40 18 T 80 12"
                fill="none"
                stroke="#0066FF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Active Vendors */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                <Store className="w-4 h-4 stroke-[2]" />
              </div>
              <span className="text-xs font-semibold text-slate-500">Active Vendors</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {overviewLoading ? '...' : activeVendorsFormatted}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 mt-1">
              ↑ {overview?.growth?.vendors ?? '0%'} <span className="text-slate-400 font-normal">vs last period</span>
            </div>
          </div>
          <div className="w-20 h-10">
            <svg viewBox="0 0 80 40" className="w-full h-full overflow-visible">
              <path
                d="M 0 32 Q 25 15, 50 25 T 80 10"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* 3. Middle Analytics Row (Line Chart + Donut Chart + Recent Bookings) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bookings Overview Line Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Bookings Overview</h2>
              <p className="text-[11px] text-slate-400 font-medium">Daily bookings breakdown across services</p>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200/70 rounded-lg text-xs font-medium text-slate-600 cursor-pointer">
              <span>{period}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bookingsSeries.length ? bookingsSeries : [{ date: 'Today', buses: 0, cabs: 0, hotels: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                />
                <Line type="monotone" dataKey="buses" name="Buses" stroke="#0066FF" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="cabs" name="Cabs" stroke="#10B981" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="hotels" name="Hotels" stroke="#8B5CF6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2 text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#0066FF]" /> Buses</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#10B981]" /> Cabs</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#8B5CF6]" /> Hotels</span>
          </div>
        </div>

        {/* Bookings by Service Donut (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="pb-2">
            <h2 className="text-sm font-bold text-slate-900">Bookings by Service</h2>
            <p className="text-[11px] text-slate-400 font-medium">Distribution by category</p>
          </div>

          {serviceShareData.length === 0 ? (
            <div className="h-44 w-full flex flex-col items-center justify-center text-xs text-slate-400">
              <span className="text-xl mb-1">📊</span>
              <span>No service bookings yet</span>
            </div>
          ) : (
            <>
              <div className="relative h-44 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={serviceShareData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {serviceShareData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [`${val}%`, 'Share']}
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-base font-black text-slate-900">{totalBookingsFormatted}</span>
                  <span className="text-[10px] font-medium text-slate-400">Total</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 pt-2 text-[11px]">
                {serviceShareData.map((s) => (
                  <div key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600 truncate">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-bold text-slate-700">{s.value}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Recent Bookings Feed (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Recent Bookings</h2>
              <p className="text-[11px] text-slate-400 font-medium">Live transaction activity</p>
            </div>
            <Link href="/bookings" className="text-xs font-semibold text-[#0066FF] hover:underline">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-100 overflow-y-auto max-h-[280px]">
            {recentBookings.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No bookings recorded yet.</div>
            ) : (
              recentBookings.map((b: any, index: number) => {
                const bType = (b.booking_type || b.bookingType || 'Bus').toUpperCase();
                const bId = b.booking_reference || b.bookingReference || `#BK-${(b.id || '').slice(0, 6).toUpperCase()}`;
                const title = b.title || `${b.from_location || 'Start'} → ${b.to_location || 'Destination'}`;
                const amount = Number(b.total_amount || b.totalAmount || 0);
                const status = b.status || 'CONFIRMED';
                const createdDate = b.created_at ? new Date(b.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently';

                return (
                  <div key={b.id || index} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        {bType === 'HOTEL' ? <Building2 className="w-4 h-4" /> : bType === 'RIDE' || bType === 'CAB' ? <Car className="w-4 h-4" /> : <Bus className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate max-w-[140px]">{title}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{bId}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-slate-900">₹{amount.toLocaleString()}</p>
                      <div className="flex items-center justify-end gap-1.5 mt-0.5">
                        <span
                          className={cn(
                            'text-[10px] font-semibold px-1.5 py-0.2 rounded-full',
                            status.toUpperCase() === 'CONFIRMED'
                              ? 'text-emerald-700 bg-emerald-50'
                              : 'text-amber-700 bg-amber-50',
                          )}
                        >
                          {status}
                        </span>
                        <span className="text-[10px] text-slate-400">{createdDate}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 4. Lower Analytics Row (Revenue BarChart + Top Destinations + Quick Actions) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue Summary Bar Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2">
            <div>
              <div className="text-xs font-semibold text-slate-500">Revenue Summary</div>
              <div className="text-xl font-black text-slate-900 flex items-center gap-2 mt-0.5">
                {totalRevenueFormatted}
                <span className="text-xs font-semibold text-emerald-600">↑ {overview?.growth?.revenue || '+18.2%'}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200/70 rounded-lg text-xs font-medium text-slate-600 cursor-pointer">
              <span>{revenuePeriod}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>
          </div>

          <div className="h-56 w-full pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueSeries.length ? revenueSeries : [{ service: 'Services', amount: 0, fill: '#0066FF' }]} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="service" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}L`} />
                <Tooltip
                  formatter={(val: any) => [`₹${val} Lakhs`, 'Revenue']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {revenueSeries.map((entry: any, index: number) => (
                    <Cell key={`bar-${index}`} fill={entry.fill || '#0066FF'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Destinations (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Top Destinations</h2>
            <Link href="/inventory/routes" className="text-xs font-semibold text-[#0066FF] hover:underline">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-100/80">
            {topDestinations.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No destination data available yet.</div>
            ) : (
              topDestinations.map((dest: any) => (
                <div key={dest.rank} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 w-3">{dest.rank}</span>
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 border border-slate-100">
                      {dest.name?.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 leading-tight">{dest.name}</p>
                      <p className="text-[10px] text-slate-400">{dest.bookings}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-32 justify-end">
                    <div className="h-1.5 w-20 bg-slate-100 rounded-full overflow-hidden">
                      <div className={cn("h-full bg-[#0066FF] rounded-full", dest.width)} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 w-7 text-right">{dest.percent}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <h2 className="text-sm font-bold text-slate-900 pb-2">Quick Actions</h2>

          <div className="grid grid-cols-4 gap-2 pt-2">
            {[
              { label: 'Add Bus Route', icon: Bus, href: '/inventory/routes/new', bg: 'bg-blue-50 text-blue-600' },
              { label: 'Add Hotel', icon: Building2, href: '/inventory/hotels/new', bg: 'bg-emerald-50 text-emerald-600' },
              { label: 'Add Cab', icon: Car, href: '/drivers', bg: 'bg-orange-50 text-orange-600' },
              { label: 'Add Vendor', icon: Store, href: '/partners', bg: 'bg-purple-50 text-purple-600' },
              { label: 'Create Offer', icon: Plus, href: '/sales', bg: 'bg-rose-50 text-rose-600' },
              { label: 'Manage Wallet', icon: Wallet, href: '/transactions', bg: 'bg-teal-50 text-teal-600' },
              { label: 'Send Notification', icon: Bell, href: '/notifications', bg: 'bg-amber-50 text-amber-600' },
              { label: 'View Reports', icon: BarChart2, href: '/reports', bg: 'bg-indigo-50 text-indigo-600' },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex flex-col items-center text-center p-2 rounded-xl hover:bg-slate-50 transition-all group"
              >
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 transition-transform group-hover:scale-105", action.bg)}>
                  <action.icon className="w-5 h-5 stroke-[2]" />
                </div>
                <span className="text-[10px] font-semibold text-slate-600 leading-tight">
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Bottom Ledger Row (Recent Users + Top Vendors + System Status) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Users (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Recent Users</h2>
            <Link href="/users" className="text-xs font-semibold text-[#0066FF] hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 font-semibold border-b border-slate-100 pb-2">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Email / Phone</th>
                  <th className="pb-2 font-medium">Registered On</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/70">
                {recentUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400 text-xs">
                      No users registered yet.
                    </td>
                  </tr>
                ) : (
                  recentUsers.map((u: any, i: number) => {
                    const name = u.name || `${u.first_name || 'User'} ${u.last_name || ''}`.trim();
                    const phone = u.phone || u.email || 'N/A';
                    const regDate = u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB') : 'Active';
                    const status = u.status || (u.is_active !== false ? 'Active' : 'Inactive');

                    return (
                      <tr key={u.id || i} className="hover:bg-slate-50/50">
                        <td className="py-2.5 font-bold text-slate-800 flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] flex items-center justify-center">
                            {name.slice(0, 1).toUpperCase()}
                          </div>
                          <span className="truncate max-w-[100px]">{name}</span>
                        </td>
                        <td className="py-2.5 font-mono text-[11px] text-slate-500">{phone}</td>
                        <td className="py-2.5 text-slate-400 text-[11px]">{regDate}</td>
                        <td className="py-2.5 text-right">
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Vendors (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Top Vendors</h2>
            <Link href="/partners" className="text-xs font-semibold text-[#0066FF] hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 font-semibold border-b border-slate-100 pb-2">
                  <th className="pb-2 font-medium">Vendor Name</th>
                  <th className="pb-2 font-medium">Service / Plan</th>
                  <th className="pb-2 font-medium">Contact</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/70">
                {topVendors.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400 text-xs">
                      No vendors listed yet.
                    </td>
                  </tr>
                ) : (
                  topVendors.map((v: any, i: number) => {
                    const name = v.company_name || v.owner_name || 'Vendor';
                    const plan = v.plan || 'Standard';
                    const phone = v.phone || v.email || 'N/A';
                    const status = v.status || 'Active';

                    return (
                      <tr key={v.id || i} className="hover:bg-slate-50/50">
                        <td className="py-2.5 font-bold text-slate-800 flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <Store className="w-3.5 h-3.5 stroke-[2]" />
                          </div>
                          <span className="truncate max-w-[120px]">{name}</span>
                        </td>
                        <td className="py-2.5 text-slate-600">{plan}</td>
                        <td className="py-2.5 font-mono text-[11px] text-slate-500">{phone}</td>
                        <td className="py-2.5 text-right">
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Status (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">System Status</h2>
            <Link href="/system" className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Health
              <ChevronRight className="w-3 h-3 text-slate-400" />
            </Link>
          </div>

          <div className="space-y-2.5 pt-2">
            {systemHealth.length === 0 ? (
              <div className="text-xs text-slate-400 py-4 text-center">Checking service health...</div>
            ) : (
              systemHealth.slice(0, 6).map((sys: any) => {
                const isUp = sys.status === 'UP';
                return (
                  <div key={sys.service} className="flex items-center justify-between text-xs py-0.5">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className={cn("w-1.5 h-1.5 rounded-full", isUp ? "bg-emerald-500" : "bg-rose-500")} />
                      {sys.service}
                    </span>
                    <span className={cn("text-[11px] font-semibold", isUp ? "text-emerald-600" : "text-rose-500")}>
                      {isUp ? `${sys.latencyMs || 12}ms` : 'DOWN'}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
