'use client';

import { PNodeDisplay } from '@/types';
import { StatusBadge } from './StatusBadge';
import { formatTimestamp } from '@/utils';

interface NodeDetailModalProps {
  node: PNodeDisplay | null;
  isOpen: boolean;
  onClose: () => void;
}

export function NodeDetailModal({ node, isOpen, onClose }: NodeDetailModalProps) {
  if (!isOpen || !node) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative glass-card gradient-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-[#00BFA5]/20 rounded-full blur-3xl" />
        
        {/* Header */}
        <div className="relative flex items-center justify-between px-6 py-5 border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-xl bg-linear-to-br from-[#00BFA5]/20 to-[#F7931A]/20 flex items-center justify-center shadow-[0_0_20px_rgba(0,191,165,0.2)]">
              <span className="material-symbols-outlined text-[#00BFA5]" style={{ fontSize: '24px' }}>dns</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Node Details</h2>
              <p className="text-xs text-white/40 font-mono truncate max-w-[200px]">{node.ipAddress}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
          </button>
        </div>

        {/* Content */}
        <div className="relative p-6 space-y-6 overflow-y-auto max-h-[calc(85vh-140px)]">
          {/* Status */}
          <div className="flex items-center gap-2">
            <StatusBadge status={node.status} size="md" />
            <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border ${
              node.is_public 
                ? 'bg-[#00BFA5]/10 text-[#00BFA5] border-[#00BFA5]/20' 
                : 'bg-white/5 text-white/50 border-white/10'
            }`}>
              {node.is_public ? 'Public' : 'Private'}
            </span>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            <InfoItem label="Public Key" value={node.pubkey || 'Unknown'} mono />
            <InfoItem label="Address" value={node.address || 'N/A'} mono />
            <InfoItem label="Port" value={node.port?.toString() || 'N/A'} />
            <InfoItem label="RPC Port" value={node.rpc_port?.toString() || 'N/A'} />
            <InfoItem label="Version" value={node.version || 'Unknown'} />
            <InfoItem label="Uptime" value={node.uptimeFormatted || '0s'} />
          </div>

          {/* Storage */}
          <div className="pt-5 border-t border-white/5">
            <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">Storage</h3>
            <div className="grid grid-cols-3 gap-3">
              <InfoItem label="Committed" value={node.storageCommittedFormatted || '0 B'} />
              <InfoItem label="Used" value={node.storageUsedFormatted || '0 B'} />
              <InfoItem label="Usage" value={`${((node.storage_usage_percent || 0) * 100).toFixed(2)}%`} />
            </div>
            
            {/* Progress bar */}
            <div className="mt-4">
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-linear-to-r from-[#00BFA5] to-[#F7931A] rounded-full transition-all"
                  style={{ width: `${Math.min((node.storage_usage_percent || 0) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="pt-5 border-t border-white/5">
            <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">Activity</h3>
            <div className="grid grid-cols-2 gap-3">
              <InfoItem label="Last Seen" value={node.lastSeenRelative || 'Unknown'} />
              <InfoItem label="Timestamp" value={node.last_seen_timestamp ? formatTimestamp(node.last_seen_timestamp) : 'N/A'} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative flex justify-end px-6 py-4 border-t border-white/5">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm font-bold border border-white/10 transition-all">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
      <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-sm text-white truncate ${mono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  );
}
