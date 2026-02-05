'use client';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { useEffect, useState } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) return null;

  return (
    <div className="flex min-h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      <Sidebar />

      {/* IMPORTANT FIX IS HERE */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar />
        <main className="p-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
