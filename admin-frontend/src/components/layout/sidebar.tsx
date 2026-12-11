'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { 
  LayoutDashboard,
  Ticket,
  Bus,
  Car,
  Building2,
  Compass,
  Package,
  Users,
  Store,
  Layers,
  CreditCard,
  BarChart3,
  Megaphone,
  Search,
  Settings,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Send,
  Navigation,
  ShieldAlert,
  Bell,
  MapPin,
  Calendar,
  Sparkles,
  Star,
  Clock,
  Camera,
  Coins,
  Bed,
  Tag,
  Gift,
  CheckSquare,
  Wallet
} from 'lucide-react';

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  // Fetch logged in profile to know active role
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

  const roleName = (profile?.role?.name || 'Super Admin').toLowerCase();
  const isBusVendor = roleName.includes('bus');
  const isHotelVendor = roleName.includes('hotel');

  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    Bookings: true,
    Hotels: true,
    BusServices: false,
    Adventures: false,
    Packages: false,
    Payments: false,
    Reports: false,
  });


  const toggleSubMenu = (name: string) => {
    setOpenSubMenus(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <aside className={cn('w-64 bg-white border-r border-slate-100 flex flex-col h-screen select-none shrink-0 shadow-xs', className)}>
      {/* Brand Header */}
      <div className="h-20 flex flex-col justify-center px-6 border-b border-slate-100/80">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-black text-2xl tracking-tight text-[#0066FF]">Niklo</span>
            <Send className="w-4 h-4 text-[#0066FF] fill-[#0066FF] -rotate-45" />
          </div>
        </Link>
        <span className="text-[11px] text-slate-400 font-medium tracking-normal mt-0.5">Kahi Bhi, Kabhi Bhi</span>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scrollbar-thin scrollbar-thumb-slate-200">
        {/* Role-Specific Navigation Rendering */}
        {isBusVendor ? (
          <>
            <Link
              href="/"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all",
                pathname === '/' 
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>

            <Link
              href="/inventory/buses"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.startsWith('/inventory/buses')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Bus className="w-4 h-4" />
              My Buses
            </Link>

            <Link
              href="/inventory/routes"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.startsWith('/inventory/routes')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <MapPin className="w-4 h-4" />
              Routes & Trips
            </Link>

            <Link
              href="/bookings/bus"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.startsWith('/bookings')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Ticket className="w-4 h-4" />
              Bookings
            </Link>

            <Link
              href="/schedules/seats"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.includes('/seats')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Layers className="w-4 h-4" />
              Seat Layout
            </Link>

            <Link
              href="/schedules"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/schedules' || pathname.startsWith('/schedules/')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Calendar className="w-4 h-4" />
              Schedules
            </Link>

            <Link
              href="/inventory/buses/edit"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.includes('/pricing')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <CreditCard className="w-4 h-4" />
              Pricing & Offers
            </Link>

            <Link
              href="/inventory/drivers"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.startsWith('/inventory/drivers') || pathname === '/drivers'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Users className="w-4 h-4" />
              Drivers & Staff
            </Link>

            <Link
              href="/inventory/buses/edit"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.includes('/amenities')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Sparkles className="w-4 h-4" />
              Amenities
            </Link>

            <Link
              href="/support"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.includes('/reviews')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Star className="w-4 h-4" />
              Reviews
            </Link>

            <Link
              href="/payouts"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/payouts'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <CreditCard className="w-4 h-4" />
              Payouts
            </Link>

            <Link
              href="/reports"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/reports'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <BarChart3 className="w-4 h-4" />
              Reports
            </Link>

            <Link
              href="/support"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/support'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <HelpCircle className="w-4 h-4" />
              Support
            </Link>
          </>
        ) : isHotelVendor ? (
          <>
            <Link
              href="/"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all",
                pathname === '/' 
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <LayoutDashboard className="w-4 h-4" />
              Hotel Dashboard
            </Link>

            <Link
              href="/bookings/hotels"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.startsWith('/bookings')
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Ticket className="w-4 h-4" />
              Room Bookings
            </Link>

            <Link
              href="/inventory/hotels"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/inventory/hotels' || pathname === '/inventory/hotels/new'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Building2 className="w-4 h-4" />
              Hotel Properties
            </Link>

            <Link
              href="/inventory/hotels/rooms"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/inventory/hotels/rooms'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Bed className="w-4 h-4" />
              Room Types & Tariffs
            </Link>

            <Link
              href="/inventory/hotels/calendar"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/inventory/hotels/calendar'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Calendar className="w-4 h-4" />
              Dates & Availability
            </Link>

            <Link
              href="/inventory/hotels/offers"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/inventory/hotels/offers'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Tag className="w-4 h-4" />
              Promotions & Deals
            </Link>

            <Link
              href="/inventory/hotels/reviews"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/inventory/hotels/reviews'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Star className="w-4 h-4" />
              Guest Reviews
            </Link>

            <Link
              href="/payouts"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/payouts'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <CreditCard className="w-4 h-4" />
              Payouts & Banking
            </Link>

            <Link
              href="/reports"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/reports'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <BarChart3 className="w-4 h-4" />
              Occupancy Reports
            </Link>

            <Link
              href="/support"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === '/support'
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <HelpCircle className="w-4 h-4" />
              Vendor Support
            </Link>
          </>
        ) : (
          <>
            {/* Dashboard Direct Item */}
            <Link
              href="/"
              className={cn(
                "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all",
                pathname === '/' 
                  ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>

            {/* Bookings Dropdown Group */}
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => toggleSubMenu('Bookings')}
                className={cn(
                  "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                  pathname.startsWith('/bookings') 
                    ? "text-[#0066FF]" 
                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <div className="flex items-center gap-3">
              <Ticket className="w-4 h-4 text-slate-500" />
              <span>Bookings</span>
            </div>
            {openSubMenus['Bookings'] ? (
              <ChevronDown className="w-4 h-4 text-blue-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {openSubMenus['Bookings'] && (
            <div className="relative mt-1 ml-5 pl-4 space-y-1 border-l border-slate-200">
              {[
                { name: 'Bus', href: '/bookings/bus', icon: Bus },
                { name: 'Cab', href: '/bookings/cab', icon: Car },
                { name: 'Hotels', href: '/bookings/hotels', icon: Building2 },
                { name: 'Adventures', href: '/bookings/adventures', icon: Compass },
                { name: 'Tour Packages', href: '/bookings/tour-packages', icon: Package },
              ].map(sub => {
                const isActive = pathname === sub.href;
                return (
                  <Link
                    key={sub.name}
                    href={sub.href}
                    className={cn(
                      "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                      isActive
                        ? "text-[#0066FF] bg-blue-50/80 font-semibold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                    )}
                  >
                    <sub.icon className={cn("w-4 h-4 stroke-[1.75]", isActive ? "text-[#0066FF]" : "text-slate-500")} />
                    <span>{sub.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Users */}
        <Link
          href="/users"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/users' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Users className="w-4 h-4" />
          Users
        </Link>

        {/* Drivers */}
        <Link
          href="/drivers"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/drivers' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Car className="w-4 h-4" />
          Drivers
        </Link>

        {/* Partners */}
        <Link
          href="/partners"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/partners' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Store className="w-4 h-4" />
          Partners
        </Link>

        {/* Rides */}
        <Link
          href="/rides"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/rides' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Navigation className="w-4 h-4" />
          Live Rides & Radar
        </Link>

        {/* 1. HOTEL MANAGEMENT VERTICAL */}
        <div>
          <button
            type="button"
            onClick={() => toggleSubMenu('Hotels')}
            className={cn(
              "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname.startsWith('/inventory/hotels') || pathname === '/bookings/hotels'
                ? "text-[#0066FF] bg-blue-50/70 font-semibold" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <div className="flex items-center gap-3.5">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>Hotel Management</span>
            </div>
            {openSubMenus['Hotels'] ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openSubMenus['Hotels'] && (
            <div className="relative mt-1 ml-5 pl-4 space-y-1 border-l border-emerald-200">
              <Link
                href="/inventory/hotels"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/hotels' || pathname === '/inventory/hotels/new' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Building2 className="w-3.5 h-3.5" />
                Hotel Properties
              </Link>
              <Link
                href="/inventory/hotels/rooms"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/hotels/rooms' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Bed className="w-3.5 h-3.5" />
                Rooms & Tariffs
              </Link>
              <Link
                href="/inventory/hotels/calendar"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/hotels/calendar' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Calendar className="w-3.5 h-3.5" />
                Availability Calendar
              </Link>
              <Link
                href="/inventory/hotels/offers"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/hotels/offers' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Tag className="w-3.5 h-3.5" />
                Offers & Promotions
              </Link>
              <Link
                href="/inventory/hotels/reviews"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/hotels/reviews' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Star className="w-3.5 h-3.5" />
                Guest Reviews & Replies
              </Link>
            </div>
          )}
        </div>

        {/* 2. BUS FLEET & TRANSIT VERTICAL */}
        <div>
          <button
            type="button"
            onClick={() => toggleSubMenu('BusServices')}
            className={cn(
              "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname.startsWith('/inventory/buses') || pathname.startsWith('/inventory/routes') || pathname.startsWith('/inventory/operators') || pathname.startsWith('/schedules')
                ? "text-[#0066FF] bg-blue-50/70 font-semibold" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <div className="flex items-center gap-3.5">
              <Bus className="w-4 h-4 text-blue-600" />
              <span>Bus Fleet & Transit</span>
            </div>
            {openSubMenus['BusServices'] ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openSubMenus['BusServices'] && (
            <div className="relative mt-1 ml-5 pl-4 space-y-1 border-l border-blue-200">
              <Link
                href="/inventory/buses"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname.startsWith('/inventory/buses') ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Bus className="w-3.5 h-3.5" />
                Bus Fleet Directory
              </Link>
              <Link
                href="/inventory/routes"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname.startsWith('/inventory/routes') ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <MapPin className="w-3.5 h-3.5" />
                Highway Routes
              </Link>
              <Link
                href="/inventory/operators"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname.startsWith('/inventory/operators') ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Building2 className="w-3.5 h-3.5" />
                Partner Operators
              </Link>
              <Link
                href="/inventory/drivers"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname.startsWith('/inventory/drivers') ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Users className="w-3.5 h-3.5" />
                Fleet Drivers
              </Link>
              <Link
                href="/schedules"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname.startsWith('/schedules') ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Calendar className="w-3.5 h-3.5" />
                Schedules & Berth Layouts
              </Link>
            </div>
          )}
        </div>

        {/* 3. ADVENTURES & ACTIVITIES VERTICAL */}
        <div>
          <button
            type="button"
            onClick={() => toggleSubMenu('Adventures')}
            className={cn(
              "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname.startsWith('/inventory/adventures') || pathname === '/bookings/adventures'
                ? "text-[#0066FF] bg-blue-50/70 font-semibold" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <div className="flex items-center gap-3.5">
              <Compass className="w-4 h-4 text-cyan-600" />
              <span>Adventures & Activities</span>
            </div>
            {openSubMenus['Adventures'] ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openSubMenus['Adventures'] && (
            <div className="relative mt-1 ml-5 pl-4 space-y-1 border-l border-cyan-200">
              <Link
                href="/inventory/adventures"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/adventures' || pathname === '/inventory/adventures/new' || pathname.startsWith('/inventory/adventures/edit') ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Compass className="w-3.5 h-3.5" />
                Activities & Watersports
              </Link>
              <Link
                href="/inventory/adventures/schedules"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/adventures/schedules' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Calendar className="w-3.5 h-3.5" />
                Schedules & Weather Freeze
              </Link>
              <Link
                href="/inventory/adventures/partners"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/adventures/partners' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Building2 className="w-3.5 h-3.5" />
                Partner KYC & Compliance
              </Link>
              <Link
                href="/bookings/adventures"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/bookings/adventures' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Ticket className="w-3.5 h-3.5" />
                Adventure Bookings
              </Link>
              <Link
                href="/inventory/adventures/settlements"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/adventures/settlements' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Wallet className="w-3.5 h-3.5" />
                Settlements & Ledger
              </Link>
            </div>
          )}
        </div>

        {/* 4. TOUR PACKAGES & HOLIDAYS VERTICAL */}
        <div>
          <button
            type="button"
            onClick={() => toggleSubMenu('Packages')}
            className={cn(
              "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname.startsWith('/inventory/packages') || pathname === '/bookings/tour-packages'
                ? "text-[#0066FF] bg-blue-50/70 font-semibold" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <div className="flex items-center gap-3.5">
              <Package className="w-4 h-4 text-amber-600" />
              <span>Tour Packages & Holidays</span>
            </div>
            {openSubMenus['Packages'] ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openSubMenus['Packages'] && (
            <div className="relative mt-1 ml-5 pl-4 space-y-1 border-l border-amber-200">
              <Link
                href="/inventory/packages"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/inventory/packages' || pathname === '/inventory/packages/new' || pathname.startsWith('/inventory/packages/edit') ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Package className="w-3.5 h-3.5" />
                Curated Packages
              </Link>
              <Link
                href="/bookings/tour-packages"
                className={cn(
                  "flex items-center gap-3.5 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                  pathname === '/bookings/tour-packages' ? "text-[#0066FF] bg-blue-50/80 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                )}
              >
                <Ticket className="w-3.5 h-3.5" />
                Package Bookings
              </Link>
            </div>
          )}
        </div>


        {/* Payments Group */}
        <div>
          <button
            type="button"
            onClick={() => toggleSubMenu('Payments')}
            className={cn(
              "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
              pathname.startsWith('/payouts') || pathname.startsWith('/refunds') || pathname.startsWith('/approvals')
                ? "text-[#0066FF] bg-blue-50/70" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <div className="flex items-center gap-3.5">
              <CreditCard className="w-4 h-4" />
              <span>Payments</span>
            </div>
            {openSubMenus['Payments'] ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {openSubMenus['Payments'] && (
            <div className="mt-1 pl-4 space-y-0.5 border-l-2 border-slate-100 ml-4">
              <Link
                href="/payouts"
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                  pathname === '/payouts' ? "text-[#0066FF] bg-blue-50 font-semibold" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Vendor Payouts
              </Link>
              <Link
                href="/transactions"
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                  pathname === '/transactions' ? "text-[#0066FF] bg-blue-50 font-semibold" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Financial Transactions
              </Link>
              <Link
                href="/refunds"
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                  pathname === '/refunds' ? "text-[#0066FF] bg-blue-50 font-semibold" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Refunds
              </Link>
              <Link
                href="/approvals"
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                  pathname === '/approvals' ? "text-[#0066FF] bg-blue-50 font-semibold" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Maker-Checker Approvals
              </Link>
            </div>
          )}
        </div>

        {/* Reports */}
        <Link
          href="/reports"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/reports' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <BarChart3 className="w-4 h-4" />
          Reports
        </Link>

        {/* Marketing */}
        <Link
          href="/sales"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/sales' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Megaphone className="w-4 h-4" />
          Marketing & Referrals
        </Link>

        {/* CMS / SEO */}
        <Link
          href="/seo/blogs"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname.startsWith('/seo') 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Search className="w-4 h-4" />
          CMS / SEO
        </Link>

        {/* Settings */}
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/settings' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>

        {/* Support */}
        <Link
          href="/support"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/support' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <HelpCircle className="w-4 h-4" />
          Support
        </Link>

        {/* Audit Logs */}
        <Link
          href="/audit"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/audit' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <ShieldAlert className="w-4 h-4" />
          Audit Trail
        </Link>

        {/* Notifications Broadcast */}
        <Link
          href="/notifications"
          className={cn(
            "flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
            pathname === '/notifications' 
              ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/20" 
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          )}
        >
          <Bell className="w-4 h-4" />
          Broadcast Alerts
        </Link>
          </>
        )}
      </div>

      {/* Bottom Promo Card matching screenshot */}
      <div className="p-3 border-t border-slate-100">
        <div className="relative rounded-2xl overflow-hidden p-4 text-white bg-gradient-to-br from-[#0066FF] to-[#0052cc] shadow-sm flex flex-col justify-between min-h-[95px]">
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="font-black text-xl tracking-tight">Niklo</span>
              <Send className="w-3.5 h-3.5 -rotate-45 fill-white text-white" />
            </div>
            <p className="text-[11px] text-blue-100/90 font-medium">
              Kahi Bhi, Kabhi Bhi
            </p>
          </div>
          <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
        </div>
      </div>
    </aside>
  );
}
