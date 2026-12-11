'use client';

import React, { createContext, useContext, useState } from 'react';

type DateRangeOption = '01 Oct 2026 - 14 Oct 2026' | 'Last 7 Days' | 'Last 14 Days' | 'Last 30 Days' | 'This Month' | 'All Time';

interface TopbarContextType {
  dateRange: DateRangeOption;
  setDateRange: (range: DateRangeOption) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
}

const TopbarContext = createContext<TopbarContextType>({
  dateRange: '01 Oct 2026 - 14 Oct 2026',
  setDateRange: () => {},
  globalSearch: '',
  setGlobalSearch: () => {},
});

export function TopbarProvider({ children }: { children: React.ReactNode }) {
  const [dateRange, setDateRange] = useState<DateRangeOption>('01 Oct 2026 - 14 Oct 2026');
  const [globalSearch, setGlobalSearch] = useState('');

  return (
    <TopbarContext.Provider value={{ dateRange, setDateRange, globalSearch, setGlobalSearch }}>
      {children}
    </TopbarContext.Provider>
  );
}

export function useTopbar() {
  return useContext(TopbarContext);
}
