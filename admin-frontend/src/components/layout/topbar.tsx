'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Calendar, ChevronDown, CheckCircle2, User, KeyRound, LogOut, ExternalLink, Loader2, X, Store } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useTopbar } from '@/context/topbar-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function Topbar() {
  const router = useRouter();
  const { dateRange, setDateRange, globalSearch, setGlobalSearch } = useTopbar();

  // Dropdown states
  const [showCalendarMenu, setShowCalendarMenu] = useState(false);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Search input state
  const [searchInput, setSearchInput] = useState(globalSearch);

  // References for outside click dismissal
  const calendarRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setShowCalendarMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotificationsMenu(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 1. Fetch real admin profile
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
    staleTime: 60000,
  });

  // 2. Fetch notifications
  const { data: notifications = [] } = useQuery({
    queryKey: ['admin-topbar-notifications'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/notifications');
        return Array.isArray(res.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  // 3. Search query across bookings, users, vendors
  const { data: searchResults, isFetching: searchFetching } = useQuery({
    queryKey: ['admin-global-search', searchInput],
    queryFn: async () => {
      if (!searchInput.trim() || searchInput.length < 2) return null;
      try {
        const [bookingsRes, usersRes] = await Promise.allSettled([
          apiClient.get(`/bookings?search=${encodeURIComponent(searchInput)}&limit=5`),
          apiClient.get(`/users?search=${encodeURIComponent(searchInput)}&limit=5`),
        ]);

        const bookings = bookingsRes.status === 'fulfilled' ? bookingsRes.value?.data?.data || [] : [];
        const users = usersRes.status === 'fulfilled' ? usersRes.value?.data?.data || [] : [];
        return { bookings, users };
      } catch {
        return { bookings: [], users: [] };
      }
    },
    enabled: searchInput.trim().length >= 2,
    staleTime: 10000,
  });

  const adminName = profile?.name || 'Super Admin';
  const adminRole = profile?.role?.name || 'Super Admin';
  const adminInitials = adminName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'SA';

  const dateOptions: Array<'01 Oct 2026 - 14 Oct 2026' | 'Last 7 Days' | 'Last 14 Days' | 'Last 30 Days' | 'This Month' | 'All Time'> = [
    '01 Oct 2026 - 14 Oct 2026',
    'Last 7 Days',
    'Last 14 Days',
    'Last 30 Days',
    'This Month',
    'All Time',
  ];

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {}
    localStorage.removeItem('admin_access_token');
    localStorage.removeItem('niklo_token');
    document.cookie = 'admin_token=; path=/; max-age=0;';
    router.push('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setGlobalSearch(searchInput);
    setShowSearchResults(false);
    router.push(`/bookings?search=${encodeURIComponent(searchInput)}`);
  };

  const unreadCount = notifications.filter((n: any) => !n.read).length || notifications.length;

  const roleName = (profile?.role?.name || '').toLowerCase();
  const isBusVendor = roleName.includes('bus');
  const isHotelVendor = roleName.includes('hotel');
  const vendorCompanyName = isBusVendor ? 'Shree Travels' : isHotelVendor ? 'Sea Adventure Diu' : null;
  const vendorSubtitle = isBusVendor ? 'Bus Operator Vendor' : isHotelVendor ? 'Adventure & Experience Vendor' : null;

  return (
    <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0 z-20 relative">
      {/* Left: Vendor Profile Badge (if vendor) or Global Search */}
      <div className="flex items-center gap-4 w-full max-w-xl">
        {vendorCompanyName && (
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                {vendorCompanyName}
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </div>
              <div className="text-[10px] text-slate-400 font-medium">{vendorSubtitle}</div>
            </div>
          </div>
        )}

        {/* Search Input & Live Results */}
        <div ref={searchRef} className="relative w-full">
          <form onSubmit={handleSearchSubmit}>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            type="search" 
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
            placeholder="Search bookings, users, vendors, routes..." 
            className="w-full pl-10 pr-10 py-2 h-11 bg-slate-50/70 border-slate-200/80 rounded-xl text-sm placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-blue-500 focus-visible:bg-white transition-all shadow-none"
          />
          {searchInput && (
            <button 
              type="button" 
              onClick={() => {
                setSearchInput('');
                setGlobalSearch('');
                setShowSearchResults(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Live Search Autocomplete Dropdown */}
        {showSearchResults && searchInput.trim().length >= 2 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 p-3 z-50 max-h-96 overflow-y-auto">
            {searchFetching ? (
              <div className="p-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" /> Searching database...
              </div>
            ) : searchResults && (searchResults.bookings.length > 0 || searchResults.users.length > 0) ? (
              <div className="space-y-3">
                {searchResults.bookings.length > 0 && (
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                      Bookings ({searchResults.bookings.length})
                    </div>
                    {searchResults.bookings.map((b: any) => (
                      <Link
                        key={b.id}
                        href={`/bookings`}
                        onClick={() => setShowSearchResults(false)}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs transition-colors"
                      >
                        <div>
                          <div className="font-semibold text-slate-800">{b.title || b.booking_reference}</div>
                          <div className="text-slate-400">{b.from_location} → {b.to_location}</div>
                        </div>
                        <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {b.booking_reference}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
                {searchResults.users.length > 0 && (
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                      Users ({searchResults.users.length})
                    </div>
                    {searchResults.users.map((u: any) => (
                      <Link
                        key={u.id}
                        href={`/users`}
                        onClick={() => setShowSearchResults(false)}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs transition-colors"
                      >
                        <div>
                          <div className="font-semibold text-slate-800">{u.name || 'Unnamed User'}</div>
                          <div className="text-slate-400">{u.phone || u.email || 'No contact'}</div>
                        </div>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          User
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-slate-400">
                No matching bookings or users found for "{searchInput}"
              </div>
            )}
          </div>
        )}
        </div>
      </div>
      
      {/* Right Controls */}
      <div className="flex items-center gap-4 lg:gap-6">
        {/* Date Filter Widget */}
        <div ref={calendarRef} className="relative hidden lg:block">
          <button
            type="button"
            onClick={() => setShowCalendarMenu(!showCalendarMenu)}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>{dateRange}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showCalendarMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* Date Range Dropdown */}
          {showCalendarMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-50">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                Select Time Window
              </div>
              {dateOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setDateRange(opt);
                    setShowCalendarMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                    dateRange === opt ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{opt}</span>
                  {dateRange === opt && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notification Bell with interactive drawer */}
        <div ref={notifRef} className="relative">
          <button 
            type="button"
            onClick={() => setShowNotificationsMenu(!showNotificationsMenu)}
            className="relative p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotificationsMenu && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-50">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600">
                    {unreadCount} new
                  </span>
                </div>
                <Link
                  href="/notifications"
                  onClick={() => setShowNotificationsMenu(false)}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                >
                  Broadcasts
                </Link>
              </div>

              <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto my-2">
                {notifications.length > 0 ? (
                  notifications.map((notif: any) => (
                    <div key={notif.id} className="py-2.5 px-1 hover:bg-slate-50/80 rounded-lg transition-colors">
                      <div className="text-xs font-semibold text-slate-800">{notif.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                        {notif.message}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {new Date(notif.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-xs text-slate-400">
                    No new notifications
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 text-center">
                <Link
                  href="/notifications"
                  onClick={() => setShowNotificationsMenu(false)}
                  className="text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors inline-block"
                >
                  Dispatch push notification →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar & Name with Dropdown Menu */}
        <div ref={userRef} className="relative">
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 pl-2 border-l border-slate-200 cursor-pointer group text-left"
          >
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-blue-50 group-hover:ring-blue-100 transition-all">
              {adminInitials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-sm font-bold text-slate-800 leading-tight flex items-center gap-1 group-hover:text-blue-600 transition-colors">
                {adminName}
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
              </div>
              <div className="text-xs text-slate-400 font-medium">{adminRole}</div>
            </div>
          </button>

          {/* User Account Menu Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-50">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <div className="text-xs font-bold text-slate-900">{adminName}</div>
                <div className="text-[11px] text-slate-400 truncate">{profile?.email || 'admin@niklo.com'}</div>
              </div>

              <Link
                href="/settings"
                onClick={() => setShowUserMenu(false)}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>Admin Profile</span>
              </Link>

              <Link
                href="/settings"
                onClick={() => setShowUserMenu(false)}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                <span>Change Password & 2FA</span>
              </Link>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

