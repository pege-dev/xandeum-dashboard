'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NetworkStatus } from '@/types';
import { useEffect } from 'react';
import Image from 'next/image';

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const navItems: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: 'dashboard' },
  // { href: '/nodes', label: 'Node List', icon: 'dns' },
  // { href: '/analytics', label: 'Analytics', icon: 'analytics' },
  // { href: '/settings', label: 'Settings', icon: 'settings' },
];

interface SidebarProps {
  networkStatus?: NetworkStatus;
  blockNumber?: number;
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ networkStatus, blockNumber, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const isOnline = networkStatus?.isOnline ?? true;

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden cursor-pointer"
          onClick={handleClose}
          onTouchEnd={handleClose}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={`
          fixed left-0 top-0 z-50 h-screen w-[240px] bg-[#0F1729] border-r border-white/5 overflow-hidden
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:z-20
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
      <div className="flex flex-col h-full p-4 relative">
        {/* Logo & Close button */}
        <div className="flex items-center justify-between px-2 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-9 rounded-xl ">
              <Image src={"/logo.png"} alt='Xandeum Logo' width={50} height={50} />
            </div>
            <div className="flex flex-col">
              <h1 className="text-base font-bold text-white">Xandeum</h1>
              <span className="text-[9px] text-white/40 uppercase tracking-wider">pNode Analytics</span>
            </div>
          </div>
          {/* Close button - mobile only */}
          {isOpen && (
            <button 
              type="button"
              onClick={handleClose}
              onTouchEnd={(e) => {
                e.preventDefault();
                handleClose();
              }}
              className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 active:bg-white/20 transition-all cursor-pointer"
              aria-label="Close sidebar"
              style={{ touchAction: 'manipulation' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>close</span>
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 flex-1">
          <span className="text-[9px] font-semibold text-white/30 uppercase tracking-wider px-3 mb-2">Menu</span>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-[#00BFA5]/10 text-[#00BFA5]'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{item.icon}</span>
                <span className={`text-sm ${isActive ? 'font-medium' : ''}`}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="mt-auto space-y-3">
          {/* Network Status */}
          <div className="p-3 rounded-xl bg-white/2 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] text-white/40 uppercase tracking-wider">Network</span>
              <div className="flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${isOnline ? 'bg-[#00BFA5]' : 'bg-red-400'}`} />
                <span className={`text-[9px] font-medium ${isOnline ? 'text-[#00BFA5]' : 'text-red-400'}`}>
                  {isOnline ? 'Live' : 'Offline'}
                </span>
              </div>
            </div>
            <p className="text-sm font-medium text-white">Mainnet</p>
            {blockNumber && <p className="text-[10px] text-white/30 font-mono mt-0.5">#{blockNumber.toLocaleString()}</p>}
          </div>

          {/* User */}
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="size-7 rounded-full bg-linear-to-br from-[#00BFA5] to-[#F7931A] flex items-center justify-center">
              <span className="text-white text-xs font-bold">U</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">User</p>
            </div>
            <button className="p-1 text-white/30 hover:text-white transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>logout</span>
            </button>
          </div>
        </div>
      </div>
      </aside>
    </>
  );
}
