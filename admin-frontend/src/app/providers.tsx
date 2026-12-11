'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 0, // Always treat data as stale so navigation immediately fetches the latest data
        refetchOnMount: 'always', // Always fetch fresh data whenever any page or component mounts
        refetchOnWindowFocus: true, // Fetch fresh data when user tabs back or focuses
        refetchInterval: 10000, // Poll every 10 seconds for real-time fleet, bookings, and inventory updates
        retry: 1,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
