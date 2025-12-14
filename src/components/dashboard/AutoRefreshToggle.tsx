'use client';

import { useState, useEffect, useCallback } from 'react';

interface AutoRefreshToggleProps {
  onRefresh: () => void;
  isRefreshing?: boolean;
  lastUpdated?: number;
}

const REFRESH_INTERVALS = [
  { label: 'Off', value: 0 },
  { label: '10s', value: 10000 },
  { label: '30s', value: 30000 },
  { label: '1m', value: 60000 },
  { label: '5m', value: 300000 },
];

export function AutoRefreshToggle({ onRefresh, isRefreshing, lastUpdated }: AutoRefreshToggleProps) {
  const [interval, setInterval_] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [lastUpdatedText, setLastUpdatedText] = useState('Never');

  const handleRefresh = useCallback(() => {
    onRefresh();
  }, [onRefresh]);

  // Auto-refresh effect
  useEffect(() => {
    if (interval === 0) {
      setCountdown(0);
      return;
    }

    setCountdown(interval / 1000);
    
    const countdownTimer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          handleRefresh();
          return interval / 1000;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownTimer);
  }, [interval, handleRefresh]);

  // Update last updated text
  useEffect(() => {
    const updateText = () => {
      if (!lastUpdated) {
        setLastUpdatedText('Never');
        return;
      }
      const seconds = Math.floor((Date.now() - lastUpdated) / 1000);
      if (seconds < 60) {
        setLastUpdatedText(`${seconds}s ago`);
      } else {
        const minutes = Math.floor(seconds / 60);
        setLastUpdatedText(`${minutes}m ago`);
      }
    };
    
    updateText();
    const timer = setInterval(updateText, 1000);
    return () => clearInterval(timer);
  }, [lastUpdated]);

  return (
    <div className="flex items-center gap-3">
      {/* Last updated */}
      <div className="hidden sm:flex items-center gap-2 text-xs text-white/40">
        <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>schedule</span>
        <span>{lastUpdatedText}</span>
      </div>

      {/* Manual refresh */}
      <button
        onClick={handleRefresh}
        disabled={isRefreshing}
        className="flex items-center justify-center size-10 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white border border-white/10 transition-all disabled:opacity-50"
      >
        <span className={`material-symbols-outlined ${isRefreshing ? 'animate-spin' : ''}`} style={{ fontSize: '18px' }}>
          refresh
        </span>
      </button>

      {/* Auto-refresh selector */}
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
            interval > 0
              ? 'bg-[#00d4aa]/10 text-[#00d4aa] border-[#00d4aa]/20'
              : 'text-white/50 hover:text-white bg-white/5 hover:bg-white/10 border-white/10'
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
            {interval > 0 ? 'autorenew' : 'timer_off'}
          </span>
          <span>
            {interval > 0 ? `${countdown}s` : 'Auto'}
          </span>
        </button>

        {showMenu && (
          <div className="absolute right-0 mt-2 w-36 glass-card rounded-xl shadow-2xl z-20 overflow-hidden border border-white/10">
            <div className="p-2">
              <p className="text-[10px] text-white/30 uppercase tracking-widest px-2 py-1">Refresh Interval</p>
              {REFRESH_INTERVALS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => { setInterval_(opt.value); setShowMenu(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    interval === opt.value ? 'bg-[#00d4aa]/10 text-[#00d4aa]' : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{opt.label}</span>
                  {interval === opt.value && (
                    <span className="material-symbols-outlined text-[#00d4aa]" style={{ fontSize: '14px' }}>check</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
