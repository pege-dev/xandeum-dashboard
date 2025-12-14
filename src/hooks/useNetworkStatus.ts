'use client';

import { useState, useEffect, useCallback } from 'react';
import { NetworkStatus } from '@/types';

const STALENESS_THRESHOLD = 30000; // 30 seconds

/**
 * Hook for monitoring network connectivity and data freshness
 */
export function useNetworkStatus(dataUpdatedAt?: number) {
  const [isOnline, setIsOnline] = useState(true);
  const [isStale, setIsStale] = useState(false);

  // Monitor browser online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // Set initial state
    setIsOnline(navigator.onLine);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check data staleness
  useEffect(() => {
    if (!dataUpdatedAt) {
      setIsStale(false);
      return;
    }

    const checkStaleness = () => {
      const now = Date.now();
      const age = now - dataUpdatedAt;
      setIsStale(age > STALENESS_THRESHOLD);
    };

    // Check immediately
    checkStaleness();

    // Check periodically
    const interval = setInterval(checkStaleness, 5000);

    return () => clearInterval(interval);
  }, [dataUpdatedAt]);

  const networkStatus: NetworkStatus = {
    isOnline,
    lastUpdated: dataUpdatedAt,
  };

  return {
    networkStatus,
    isOnline,
    isStale,
  };
}

/**
 * Checks if data is stale based on timestamp
 * **Feature: xandeum-pnodes-dashboard, Property 12: Data Staleness Detection**
 * **Validates: Requirements 7.3**
 */
export function isDataStale(dataUpdatedAt: number, threshold: number = STALENESS_THRESHOLD): boolean {
  const now = Date.now();
  const age = now - dataUpdatedAt;
  return age > threshold;
}
