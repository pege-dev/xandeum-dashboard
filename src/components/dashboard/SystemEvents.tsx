'use client';

import { SystemEvent, EventType, PNodeDisplay } from '@/types';

interface SystemEventsProps {
  events: SystemEvent[];
  onViewAll?: () => void;
}

const eventStyles: Record<EventType, { icon: string; iconColor: string; bgColor: string; glowColor: string }> = {
  success: { icon: 'check_circle', iconColor: 'text-[#00d4aa]', bgColor: 'bg-[#00d4aa]/10', glowColor: 'shadow-[0_0_10px_rgba(0,212,170,0.2)]' },
  info: { icon: 'info', iconColor: 'text-[#6366f1]', bgColor: 'bg-[#6366f1]/10', glowColor: 'shadow-[0_0_10px_rgba(99,102,241,0.2)]' },
  warning: { icon: 'warning', iconColor: 'text-amber-400', bgColor: 'bg-amber-500/10', glowColor: 'shadow-[0_0_10px_rgba(245,158,11,0.2)]' },
  error: { icon: 'error', iconColor: 'text-red-400', bgColor: 'bg-red-500/10', glowColor: 'shadow-[0_0_10px_rgba(239,68,68,0.2)]' },
};

export function SystemEvents({ events }: SystemEventsProps) {
  return (
    <div className="rounded-2xl glass-card gradient-border flex flex-col relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#6366f1]/10 rounded-full blur-3xl" />
      
      {/* Header */}
      <div className="relative px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-sm font-bold text-white">Activity</h3>
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#00d4aa]" />
          <span className="text-[9px] text-[#00d4aa] font-bold uppercase">Live</span>
        </div>
      </div>

      {/* Events */}
      <div className="relative flex-1 overflow-y-auto p-2">
        {events.length === 0 ? (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-white/20 mb-2" style={{ fontSize: '32px' }}>event_note</span>
            <p className="text-sm text-white/40">No events</p>
          </div>
        ) : (
          <div className="space-y-2">
            {events.map((event) => {
              const style = eventStyles[event.type];
              return (
                <div key={event.id} className="flex items-start gap-2 p-2 rounded-lg bg-white/2 hover:bg-white/5 transition-all cursor-pointer group">
                  <div className={`size-6 rounded-md ${style.bgColor} flex items-center justify-center shrink-0`}>
                    <span className={`material-symbols-outlined ${style.iconColor}`} style={{ fontSize: '14px' }}>{style.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white truncate">{event.title}</p>
                    <p className="text-[10px] text-white/40 truncate">{event.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function generateEventsFromNodes(nodes: PNodeDisplay[]): SystemEvent[] {
  const events: SystemEvent[] = [];
  const now = Math.floor(Date.now() / 1000);
  
  const activeCount = nodes.filter(n => n.status === 'active').length;
  const syncingCount = nodes.filter(n => n.status === 'syncing').length;
  const offlineCount = nodes.filter(n => n.status === 'offline').length;
  
  if (activeCount > 0) {
    events.push({ id: 'network-status', type: 'success', title: 'Network Healthy', description: `${activeCount} nodes active, ${syncingCount} syncing.`, timestamp: now - 60 });
  }
  
  if (offlineCount > 0) {
    events.push({ id: 'offline-warning', type: 'warning', title: 'Offline Nodes Detected', description: `${offlineCount} node${offlineCount > 1 ? 's' : ''} currently offline.`, timestamp: now - 120 });
  }
  
  const recentNodes = nodes.filter(n => n.status === 'active').sort((a, b) => b.last_seen_timestamp - a.last_seen_timestamp).slice(0, 3);
  
  recentNodes.forEach((node, index) => {
    events.push({ id: `recent-${index}`, type: 'info', title: 'Node Active', description: `${node.ipAddress} - v${node.version || 'Unknown'}`, timestamp: node.last_seen_timestamp });
  });
  
  const totalStorage = nodes.reduce((sum, n) => sum + (n.storage_committed || 0), 0);
  if (totalStorage > 0) {
    const totalGB = (totalStorage / (1024 * 1024 * 1024)).toFixed(2);
    events.push({ id: 'storage-info', type: 'success', title: 'Storage Committed', description: `Total ${totalGB} GB committed across network.`, timestamp: now - 300 });
  }
  
  return events.sort((a, b) => b.timestamp - a.timestamp).slice(0, 6);
}
