'use client';

import { useState, useRef, useEffect } from 'react';
import { SystemEvent } from '@/types';
import Image from 'next/image';

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
  version?: string;
  notifications?: SystemEvent[];
  onMenuClick?: () => void;
}

export function Header({ onSearch, searchQuery = '', version = 'v0.7.0', notifications = [], onMenuClick }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Update time periodically for relative timestamps
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch?.(e.target.value);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getEventIcon = (type: SystemEvent['type']) => {
    switch (type) {
      case 'success': return 'check_circle';
      case 'warning': return 'warning';
      case 'error': return 'error';
      default: return 'info';
    }
  };

  const getEventColor = (type: SystemEvent['type']) => {
    switch (type) {
      case 'success': return 'text-[#00BFA5]';
      case 'warning': return 'text-[#F7931A]';
      case 'error': return 'text-red-400';
      default: return 'text-[#9B59B6]';
    }
  };

  const formatTime = (timestamp: number) => {
    const diff = currentTime - timestamp;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  const unreadCount = notifications.length;

  return (
    <header className="flex items-center justify-between glass border-b border-white/5 px-3 sm:px-6 lg:px-8 py-3 sm:py-4 sticky top-0 z-30">
      {/* Mobile menu & logo */}
      <div className="flex items-center gap-2 sm:gap-3 lg:hidden">
        <button 
          onClick={onMenuClick}
          className="p-1.5 sm:p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-all"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>menu</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-7 sm:size-8 rounded-lg">
            <Image src={"/logo.png"} alt='Xandeum Logo' width={50} height={50} />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white">Xandeum</span>
        </div>
      </div>

      {/* Search */}
      <div className="hidden lg:flex items-center gap-4 flex-1 max-w-lg">
        <div className="relative w-full group">
          <div className="absolute inset-0 bg-linear-to-r from-[#00BFA5]/20 to-[#F7931A]/20 rounded-xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
          <span 
            className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#00BFA5] transition-colors"
            style={{ fontSize: '18px' }}
          >
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            className="relative h-11 pl-11 pr-20 w-full rounded-xl bg-white/5 border border-white/10 focus:border-[#00BFA5]/50 text-sm text-white placeholder-white/30 transition-all outline-none focus:ring-2 focus:ring-[#00BFA5]/20"
            placeholder="Search nodes by IP or pubkey..."
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex h-6 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 font-mono text-[10px] text-white/30">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Version Badge */}
        <div className="hidden md:flex items-center">
          <span className="px-3 py-1.5 rounded-lg bg-[#00BFA5]/10 text-[#00BFA5] text-xs font-bold border border-[#00BFA5]/20 shadow-[0_0_15px_rgba(0,191,165,0.1)]">
            {version}
          </span>
        </div>

        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative flex items-center justify-center size-8 sm:size-10 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white border border-white/10 transition-all hover:border-white/20"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>notifications</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] sm:min-w-[18px] h-[16px] sm:h-[18px] flex items-center justify-center bg-[#00BFA5] rounded-full text-[9px] sm:text-[10px] font-bold text-[#0D1B2A] shadow-[0_0_8px_#00BFA5]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 glass-card rounded-xl backdrop-blur-lg shadow-2xl z-50 overflow-hidden border border-white/10">
              <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                <h4 className="text-sm font-bold text-white">Notifications</h4>
                <span className="text-[10px] text-white/40">{unreadCount} new</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center">
                    <span className="material-symbols-outlined text-white/20 mb-2" style={{ fontSize: '32px' }}>notifications_off</span>
                    <p className="text-xs text-white/40">No notifications</p>
                  </div>
                ) : (
                  notifications.slice(0, 10).map((event) => (
                    <div key={event.id} className="px-4 py-3 hover:bg-white/5 backdrop-blur-md bg-transparent transition-colors border-b border-white/5 last:border-0">
                      <div className="flex items-start gap-3">
                        <span className={`material-symbols-outlined ${getEventColor(event.type)} mt-0.5`} style={{ fontSize: '16px' }}>
                          {getEventIcon(event.type)}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white truncate">{event.title}</p>
                          <p className="text-[10px] text-white/40 truncate">{event.description}</p>
                          <p className="text-[10px] text-white/30 mt-1">{formatTime(event.timestamp)}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
