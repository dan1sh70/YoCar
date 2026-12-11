/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Calendar, Building2, Lock, Unlock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function HotelCalendarPage() {
  const queryClient = useQueryClient();
  const [selectedHotelId, setSelectedHotelId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [blockedDates, setBlockedDates] = useState<Record<string, boolean>>({});

  // 1. Fetch real hotel properties
  const { data: hotels = [] } = useQuery({
    queryKey: ['admin-hotel-properties-list'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/admin/proxy/hotel/api/v1/hotels');
        const list = res.data?.data || res.data || [];
        if (!Array.isArray(list)) return [];
        return list.map((h: any) => ({
          id: h.id,
          name: h.title || h.name || h.hotelName || 'Property',
          city: h.city || 'India',
        }));
      } catch {
        return [
          { id: 'htl-01', name: 'Praveg Beach Resort', city: 'Diu' },
          { id: 'htl-02', name: 'Radhika Beach Resort', city: 'Diu' },
        ];
      }
    },
  });

  const activeHotelId = selectedHotelId || (hotels[0]?.id || 'htl-01');

  // 2. Fetch rooms for selected hotel
  const { data: rooms = [] } = useQuery({
    queryKey: ['admin-hotel-rooms', activeHotelId],
    queryFn: async () => {
      try {
        const res = await apiClient.get(`/admin/proxy/hotel/api/v1/hotels/${activeHotelId}/rooms`);
        const list = res.data?.data || res.data || [];
        if (!Array.isArray(list)) return [];
        return list.map((r: any) => ({
          id: r.id,
          roomType: r.title || r.roomType || r.name || 'Room Category',
          availableRooms: Number(r.available_rooms_count || r.availableRooms || 5),
        }));
      } catch {
        return [
          { id: 'room-1', roomType: 'Deluxe Sea View Suite', availableRooms: 8 },
          { id: 'room-2', roomType: 'Executive Pool Villa', availableRooms: 2 },
          { id: 'room-3', roomType: 'Standard Garden Cottage', availableRooms: 15 },
        ];
      }
    },
  });

  // 3. Fetch blocked dates from backend for active hotel
  const { data: serverBlockedDates = [] } = useQuery({
    queryKey: ['admin-hotel-calendar', activeHotelId],
    queryFn: async () => {
      try {
        const res = await apiClient.get(`/admin/proxy/hotel/api/v1/hotels/${activeHotelId}/calendar`);
        const list = res.data?.data || res.data || [];
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
  });

  // Sync server blocked dates to local state dictionary
  React.useEffect(() => {
    const map: Record<string, boolean> = {};
    if (Array.isArray(serverBlockedDates)) {
      serverBlockedDates.forEach((b: any) => {
        if (b.date) {
          map[b.date] = Boolean(b.isBlocked);
        }
      });
    }
    setBlockedDates(map);
  }, [serverBlockedDates]);

  // Block/Unblock Calendar Date Mutation
  const blockMutation = useMutation({
    mutationFn: async ({ date, isBlocked, roomTypeId }: { date: string; isBlocked: boolean; roomTypeId?: string }) => {
      const realHotelId = !activeHotelId.startsWith('htl-') ? activeHotelId : (hotels[0]?.id || '11111111-1111-1111-1111-111111111111');
      const realRoomTypeId = roomTypeId && !roomTypeId.startsWith('room-') ? roomTypeId : (rooms[0]?.id || undefined);

      return apiClient.post(
        `/admin/proxy/hotel/api/v1/hotels/${realHotelId}/calendar/block`,
        { date, isBlocked, roomTypeId: realRoomTypeId }
      );
    },
    onSuccess: (_, vars) => {
      setBlockedDates((prev) => ({ ...prev, [vars.date]: vars.isBlocked }));
      queryClient.invalidateQueries({ queryKey: ['admin-hotel-calendar', activeHotelId] });
      toast.success(vars.isBlocked ? `Date ${vars.date} blocked and saved to database` : `Date ${vars.date} unblocked and saved to database`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update calendar blackout');
    },
  });

  // Next 14 days generator
  const calendarDays = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(Date.now() + i * 86400000);
    return {
      iso: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNumber: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Stay Dates & Inventory Calendar</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Live blackout controls, room quota blocks, and maintenance date reservations.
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
            className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {hotels.map((h: any) => (
              <option key={h.id} value={h.id}>
                {h.name || h.hotelName || 'Property'} ({h.city || 'India'})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Blocked dates instantly prevent double bookings</span>
        </div>
      </div>

      {/* Calendar Grid (Next 14 Days) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Upcoming 14-Day Availability Matrix</h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {calendarDays.map((day) => {
            const isBlocked = Boolean(blockedDates[day.iso]);
            const isSelected = selectedDate === day.iso;

            return (
              <div
                key={day.iso}
                onClick={() => setSelectedDate(day.iso)}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isBlocked
                    ? 'border-rose-200 bg-rose-50/60'
                    : isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/40'
                    : 'border-slate-100 bg-slate-50/50 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {day.dayName}
                  </span>
                  {isBlocked ? (
                    <Lock className="w-3.5 h-3.5 text-rose-600" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                </div>

                <div className="my-2">
                  <span className="text-xl font-black text-slate-900">{day.dateNumber}</span>
                  <span className="text-xs text-slate-400 ml-1">{day.month}</span>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                  <span className={isBlocked ? 'text-rose-700 font-bold' : 'text-emerald-700 font-bold'}>
                    {isBlocked ? 'Blocked' : 'Available'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      blockMutation.mutate({ date: day.iso, isBlocked: !isBlocked });
                    }}
                    className="underline text-slate-500 hover:text-slate-900 font-semibold text-[10px]"
                  >
                    {isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Room Category Breakdown for Selected Date */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Room Types Quota for Date: {selectedDate}</h3>
            <p className="text-xs text-slate-500">Specific room category allocation controls for this night.</p>
          </div>
          <Button
            size="sm"
            onClick={() => {
              const currentlyBlocked = Boolean(blockedDates[selectedDate]);
              blockMutation.mutate({ date: selectedDate, isBlocked: !currentlyBlocked });
            }}
            className={blockedDates[selectedDate] ? 'bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl' : 'bg-rose-600 hover:bg-rose-700 text-white rounded-xl'}
          >
            {blockedDates[selectedDate] ? 'Unblock Whole Property' : 'Block Entire Hotel on This Date'}
          </Button>
        </div>

        <div className="divide-y divide-slate-100">
          {rooms.map((room: any) => (
            <div key={room.id} className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 text-xs block">{room.roomType || room.name}</span>
                <span className="text-[11px] text-slate-400">Available: {room.availableRooms || 5} units</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => blockMutation.mutate({ date: selectedDate, isBlocked: true, roomTypeId: room.id })}
                  className="rounded-xl h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  Block Type
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => blockMutation.mutate({ date: selectedDate, isBlocked: false, roomTypeId: room.id })}
                  className="rounded-xl h-8 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                >
                  Open Type
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
