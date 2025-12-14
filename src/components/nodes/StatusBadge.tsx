'use client';

import { NodeStatus } from '@/types';

interface StatusBadgeProps {
  status: NodeStatus;
  size?: 'sm' | 'md';
}

const statusConfig = {
  active: {
    label: 'Active',
    bgClass: 'bg-[#00BFA5]/10',
    textClass: 'text-[#00BFA5]',
    dotClass: 'status-online',
  },
  syncing: {
    label: 'Syncing',
    bgClass: 'bg-[#9B59B6]/10',
    textClass: 'text-[#9B59B6]',
    dotClass: 'status-syncing',
  },
  offline: {
    label: 'Offline',
    bgClass: 'bg-red-500/10',
    textClass: 'text-red-400',
    dotClass: 'status-offline',
  },
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = statusConfig[status];
  const sizeClasses = size === 'sm' ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1.5 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg font-bold uppercase tracking-wider ${config.bgClass} ${config.textClass} ${sizeClasses}`}>
      <span className={`size-1.5 rounded-full ${config.dotClass}`} />
      {config.label}
    </span>
  );
}
