'use client';

import { ReactNode, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { NetworkStatus, SystemEvent } from '@/types';

interface LayoutProps {
  children: ReactNode;
  networkStatus?: NetworkStatus;
  blockNumber?: number;
  onSearch?: (query: string) => void;
  searchQuery?: string;
  notifications?: SystemEvent[];
}

export function Layout({ 
  children, 
  networkStatus, 
  blockNumber,
  onSearch,
  searchQuery,
  notifications
}: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-[#0D1B2A] overflow-x-hidden">
      <Sidebar 
        networkStatus={networkStatus} 
        blockNumber={blockNumber} 
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col min-h-screen w-full lg:ml-[240px] overflow-x-hidden">
        <Header 
          onSearch={onSearch} 
          searchQuery={searchQuery} 
          notifications={notifications}
          onMenuClick={() => setSidebarOpen(true)}
        />
        
        <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-y-auto overflow-x-hidden">
          <div className="max-w-[1600px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
