'use client';
import { DataProvider } from '@/context/data-context';
import { TopNav } from '@/components/layout/top-nav';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DataProvider>
      <div className="flex flex-col min-h-screen">
        <TopNav />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Breadcrumbs />
          {children}
        </main>
      </div>
    </DataProvider>
  );
}
