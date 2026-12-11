import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { TopbarProvider } from '@/context/topbar-context';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TopbarProvider>
      <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Topbar />
          <main className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
            {children}
          </main>
        </div>
      </div>
    </TopbarProvider>
  );
}
