'use client';

import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { PNodeDisplay } from '@/types';
import { formatBytes } from '@/utils';

interface StorageDistributionProps {
  nodes: PNodeDisplay[];
  isLoading?: boolean;
}

const COLORS = ['#00BFA5', '#F7931A', '#9B59B6', '#00E5C4', '#FFB347'];

export function StorageDistribution({ nodes, isLoading }: StorageDistributionProps) {
  const data = useMemo(() => {
    if (!nodes || nodes.length === 0) return [];
    
    // Group by storage ranges
    const ranges = [
      { name: '0-10 GB', min: 0, max: 10 * 1024 * 1024 * 1024 },
      { name: '10-50 GB', min: 10 * 1024 * 1024 * 1024, max: 50 * 1024 * 1024 * 1024 },
      { name: '50-100 GB', min: 50 * 1024 * 1024 * 1024, max: 100 * 1024 * 1024 * 1024 },
      { name: '100-500 GB', min: 100 * 1024 * 1024 * 1024, max: 500 * 1024 * 1024 * 1024 },
      { name: '500+ GB', min: 500 * 1024 * 1024 * 1024, max: Infinity },
    ];
    
    return ranges.map((range, index) => {
      const count = nodes.filter(n => {
        const storage = n.storage_committed || 0;
        return storage >= range.min && storage < range.max;
      }).length;
      return { name: range.name, value: count, color: COLORS[index] };
    }).filter(d => d.value > 0);
  }, [nodes]);

  const totalStorage = useMemo(() => {
    return nodes.reduce((sum, n) => sum + (n.storage_committed || 0), 0);
  }, [nodes]);

  if (isLoading) {
    return (
      <div className="rounded-2xl glass-card gradient-border p-6 h-[300px] animate-pulse">
        <div className="h-full bg-white/5 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl glass-card gradient-border p-5 relative overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-white">Storage Distribution</h3>
          <p className="text-[10px] text-white/40 mt-0.5">By committed storage range</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-white">{formatBytes(totalStorage)}</p>
          <p className="text-[9px] text-white/40 uppercase">Total</p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={30} outerRadius={45} paddingAngle={3} dataKey="value" stroke="none">
                {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'rgba(18, 18, 26, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '11px' }} formatter={(value: number) => [`${value} nodes`, 'Count']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 min-w-0 space-y-1.5">
          {data.map((item, index) => (
            <div key={index} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[10px] text-white/60 truncate">{item.name}</span>
              </div>
              <span className="text-[10px] font-bold text-white shrink-0">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
