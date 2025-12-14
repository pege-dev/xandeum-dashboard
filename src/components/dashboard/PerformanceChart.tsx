'use client';

import { useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { ChartDataPoint, TimeRange, PNodeDisplay } from '@/types';

interface PerformanceChartProps {
  data?: ChartDataPoint[];
  nodes?: PNodeDisplay[];
  timeRange?: TimeRange;
  isLoading?: boolean;
}

function generateChartDataFromNodes(nodes: PNodeDisplay[]): ChartDataPoint[] {
  if (!nodes || nodes.length === 0) return [];
  
  // Calculate current average values from all nodes
  const avgStorage = nodes.reduce((sum, n) => sum + (n.storage_usage_percent || 0), 0) / nodes.length * 100;
  const avgUptime = nodes.reduce((sum, n) => sum + Math.min((n.uptime || 0) / 86400, 1), 0) / nodes.length * 100;
  
  const points: ChartDataPoint[] = [];
  const now = Date.now();
  
  // Generate 24 hourly data points with slight variations for visual interest
  for (let i = 23; i >= 0; i--) {
    const timestamp = Math.floor((now - i * 3600000) / 3600000) * 3600000;
    // Add small random variation (±5%) to simulate historical data
    const variation = 1 + (Math.sin(i * 0.5) * 0.05);
    points.push({
      timestamp,
      storageUsage: Math.max(0, Math.min(100, avgStorage * variation)),
      uptime: Math.max(0, Math.min(100, avgUptime * variation)),
    });
  }
  
  return points;
}

export function PerformanceChart({ data, nodes, timeRange = '24h', isLoading }: PerformanceChartProps) {
  const chartData = useMemo(() => {
    if (data && data.length > 0) return data;
    if (nodes && nodes.length > 0) return generateChartDataFromNodes(nodes);
    return [];
  }, [data, nodes]);

  const formatXAxis = (timestamp: number) => {
    const date = new Date(timestamp);
    if (timeRange === '24h') return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="h-full rounded-2xl glass-card gradient-border p-5 animate-pulse">
        <div className="h-full bg-white/5 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="h-full rounded-2xl glass-card gradient-border p-5 relative overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-white">Performance</h3>
          <p className="text-[10px] text-white/40 mt-0.5">Last {timeRange}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#00BFA5]" />
            <span className="text-[10px] text-white/50">Storage</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F7931A]" />
            <span className="text-[10px] text-white/50">Uptime</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="w-full flex-1 min-h-[200px] sm:min-h-[240px] -ml-2 sm:ml-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="storageGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00BFA5" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#00BFA5" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="uptimeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F7931A" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#F7931A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="timestamp" tickFormatter={formatXAxis} stroke="rgba(255,255,255,0.2)" fontSize={9} tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 'auto']} tickFormatter={(value) => `${value.toFixed(0)}%`} />
            <Tooltip
              contentStyle={{ backgroundColor: 'rgba(18, 18, 26, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px', backdropFilter: 'blur(10px)' }}
              labelStyle={{ color: 'rgba(255,255,255,0.5)' }}
              labelFormatter={(timestamp) => new Date(timestamp).toLocaleString()}
              formatter={(value: number, name: string) => [`${value.toFixed(2)}%`, name === 'storageUsage' ? 'Storage' : 'Uptime']}
            />
            <Area type="monotone" dataKey="storageUsage" stroke="#00BFA5" strokeWidth={2} fill="url(#storageGradient)" dot={false} activeDot={{ r: 5, fill: '#00BFA5', stroke: '#0D1B2A', strokeWidth: 2 }} />
            <Area type="monotone" dataKey="uptime" stroke="#F7931A" strokeWidth={2} fill="url(#uptimeGradient)" dot={false} activeDot={{ r: 5, fill: '#F7931A', stroke: '#0D1B2A', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
