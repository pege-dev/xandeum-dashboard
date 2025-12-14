'use client';

import { useState } from 'react';
import { StatsCard } from './StatsCard';
import { NetworkOverview as NetworkOverviewType, TimeRange } from '@/types';
import { formatBytes, formatPercentage } from '@/utils';

interface NetworkOverviewProps {
  data: NetworkOverviewType;
  isLoading?: boolean;
}

export function NetworkOverview({ data, isLoading }: NetworkOverviewProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  const timeRanges: TimeRange[] = ['24h', '7d', '30d'];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-white/5 rounded-xl animate-pulse" />
          <div className="h-10 w-36 bg-white/5 rounded-xl animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 sm:h-32 bg-white/5 rounded-xl sm:rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-2xl font-bold text-white">Network Overview</h2>
          <p className="text-xs sm:text-sm text-white/40 mt-0.5 sm:mt-1">
            Real-time pNode network statistics
          </p>
        </div>
        
        {/* Time range selector */}
        <div className="flex items-center gap-1 p-1 rounded-lg sm:rounded-xl bg-white/5 border border-white/10 self-start sm:self-auto">
          {timeRanges.map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all ${
                timeRange === range
                  ? 'bg-linear-to-r from-[#00BFA5] to-[#00A896] text-[#0D1B2A] shadow-[0_0_15px_rgba(0,191,165,0.3)]'
                  : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatsCard
          title="Total Nodes"
          value={data.totalNodes.toLocaleString()}
          icon="dns"
          colorScheme="primary"
        />
        
        <StatsCard
          title="Active Nodes"
          value={data.activeNodes.toLocaleString()}
          icon="check_circle"
          colorScheme="secondary"
          change={{
            value: Math.round((data.activeNodes / Math.max(data.totalNodes, 1)) * 100),
            isPositive: true,
            label: 'online',
          }}
        />
        
        <StatsCard
          title="Total Storage"
          value={formatBytes(data.totalStorageCommitted)}
          icon="storage"
          colorScheme="purple"
        />
        
        <StatsCard
          title="Avg Usage"
          value={formatPercentage(data.averageStorageUsage)}
          icon="pie_chart"
          colorScheme="orange"
        />
      </div>
    </div>
  );
}
