'use client';

import { useState, useMemo } from 'react';
import { PNodeDisplay, NodeStatus } from '@/types';
import { StatusBadge } from './StatusBadge';
import { truncatePubkey, formatPercentage } from '@/utils';

interface NodeTableProps {
  nodes: PNodeDisplay[];
  onNodeClick?: (node: PNodeDisplay) => void;
  onExport?: (format: 'csv' | 'json') => void;
  isLoading?: boolean;
}

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
type SortField = 'pubkey' | 'status' | 'storage' | 'uptime' | 'ip';
type SortOrder = 'asc' | 'desc';

export function NodeTable({ nodes, onNodeClick, onExport, isLoading }: NodeTableProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [statusFilter, setStatusFilter] = useState<NodeStatus | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('status');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Filter and sort nodes
  const processedNodes = useMemo(() => {
    let result = [...nodes];
    
    // Filter by status
    if (statusFilter !== 'all') {
      result = result.filter(n => n.status === statusFilter);
    }
    
    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'storage':
          comparison = (a.storage_usage_percent || 0) - (b.storage_usage_percent || 0);
          break;
        case 'uptime':
          comparison = (a.uptime || 0) - (b.uptime || 0);
          break;
        case 'ip':
          comparison = a.ipAddress.localeCompare(b.ipAddress);
          break;
        case 'status':
          const statusOrder = { active: 0, syncing: 1, offline: 2 };
          comparison = statusOrder[a.status] - statusOrder[b.status];
          break;
        default:
          comparison = (a.pubkey || '').localeCompare(b.pubkey || '');
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return result;
  }, [nodes, statusFilter, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedNodes.length / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, processedNodes.length);
  const paginatedNodes = useMemo(() => processedNodes.slice(startIndex, endIndex), [processedNodes, startIndex, endIndex]);

  const handlePageChange = (page: number) => setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  const handlePageSizeChange = (size: number) => { setPageSize(size); setCurrentPage(1); };
  
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const statusCounts = useMemo(() => ({
    all: nodes.length,
    active: nodes.filter(n => n.status === 'active').length,
    syncing: nodes.filter(n => n.status === 'syncing').length,
    offline: nodes.filter(n => n.status === 'offline').length,
  }), [nodes]);

  const renderSortIcon = (field: SortField) => (
    <span className={`material-symbols-outlined ml-1 transition-transform ${sortField === field ? 'text-[#00BFA5]' : 'text-white/20'}`} style={{ fontSize: '14px' }}>
      {sortField === field ? (sortOrder === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
    </span>
  );

  if (isLoading) {
    return (
      <div className="rounded-2xl glass-card gradient-border overflow-hidden">
        <div className="p-5 border-b border-white/5"><div className="h-6 w-32 bg-white/5 rounded-lg animate-pulse" /></div>
        <div className="p-5 space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />)}</div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl glass-card gradient-border overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <h3 className="text-sm sm:text-base font-bold text-white">pNode List</h3>
          <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-[#00BFA5]/10 text-[#00BFA5] text-[10px] sm:text-xs font-bold">{processedNodes.length}</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Filter Button */}
          <div className="relative">
            <button 
              onClick={() => setShowFilterMenu(!showFilterMenu)} 
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold transition-all border ${
                statusFilter !== 'all' 
                  ? 'bg-[#00BFA5]/10 text-[#00BFA5] border-[#00BFA5]/20' 
                  : 'text-white/50 hover:text-white bg-white/5 hover:bg-white/10 border-white/10'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>filter_list</span>
              <span className="hidden xs:inline">Filter</span> {statusFilter !== 'all' && `(${statusFilter})`}
            </button>
            {showFilterMenu && (
              <div className="absolute right-0 mt-2 w-48 glass-card rounded-xl shadow-2xl z-20 overflow-hidden border border-white/10">
                <div className="p-2">
                  <p className="text-[10px] text-white/30 uppercase tracking-widest px-2 py-1">Status</p>
                  {(['all', 'active', 'syncing', 'offline'] as const).map(status => (
                    <button
                      key={status}
                      onClick={() => { setStatusFilter(status); setShowFilterMenu(false); setCurrentPage(1); }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        statusFilter === status ? 'bg-[#00BFA5]/10 text-[#00BFA5]' : 'text-white/70 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="capitalize">{status}</span>
                      <span className="text-white/30">{statusCounts[status]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Export Button */}
          <div className="relative">
            <button onClick={() => setShowExportMenu(!showExportMenu)} className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold text-white/50 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all">
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>download</span><span className="hidden xs:inline">Export</span>
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-32 glass-card rounded-xl shadow-2xl z-20 overflow-hidden border border-white/10">
                <button onClick={() => { onExport?.('csv'); setShowExportMenu(false); }} className="w-full px-4 py-3 text-left text-xs font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors">CSV</button>
                <button onClick={() => { onExport?.('json'); setShowExportMenu(false); }} className="w-full px-4 py-3 text-left text-xs font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors">JSON</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              <th className="py-4 px-6 text-left text-[10px] font-bold text-white/30 uppercase tracking-widest">
                <button onClick={() => handleSort('pubkey')} className="flex items-center hover:text-white/60 transition-colors">
                  Node {renderSortIcon('pubkey')}
                </button>
              </th>
              <th className="py-4 px-6 text-left text-[10px] font-bold text-white/30 uppercase tracking-widest">
                <button onClick={() => handleSort('status')} className="flex items-center hover:text-white/60 transition-colors">
                  Status {renderSortIcon('status')}
                </button>
              </th>
              <th className="py-4 px-6 text-left text-[10px] font-bold text-white/30 uppercase tracking-widest">
                <button onClick={() => handleSort('ip')} className="flex items-center hover:text-white/60 transition-colors">
                  IP Address {renderSortIcon('ip')}
                </button>
              </th>
              <th className="py-4 px-6 text-left text-[10px] font-bold text-white/30 uppercase tracking-widest">Version</th>
              <th className="py-4 px-6 text-left text-[10px] font-bold text-white/30 uppercase tracking-widest">
                <button onClick={() => handleSort('storage')} className="flex items-center hover:text-white/60 transition-colors">
                  Storage {renderSortIcon('storage')}
                </button>
              </th>
              <th className="py-4 px-6 text-left text-[10px] font-bold text-white/30 uppercase tracking-widest">
                <button onClick={() => handleSort('uptime')} className="flex items-center hover:text-white/60 transition-colors">
                  Uptime {renderSortIcon('uptime')}
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paginatedNodes.length === 0 ? (
              <tr><td colSpan={6} className="py-16 text-center"><div className="flex flex-col items-center gap-3"><span className="material-symbols-outlined text-white/20" style={{ fontSize: '48px' }}>dns</span><p className="text-sm text-white/40">No nodes found</p></div></td></tr>
            ) : paginatedNodes.map((node) => (
              <tr key={node.address} onClick={() => onNodeClick?.(node)} className="hover:bg-white/2 transition-colors cursor-pointer group">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className={`size-10 rounded-xl flex items-center justify-center ${node.status === 'active' ? 'bg-[#00BFA5]/10' : node.status === 'syncing' ? 'bg-[#9B59B6]/10' : 'bg-white/5'}`}>
                      <span className={`material-symbols-outlined ${node.status === 'active' ? 'text-[#00BFA5]' : node.status === 'syncing' ? 'text-[#9B59B6]' : 'text-white/30'}`} style={{ fontSize: '18px' }}>dns</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white group-hover:text-[#00BFA5] transition-colors font-mono">{truncatePubkey(node.pubkey, 4)}</p>
                      <p className="text-[10px] text-white/30 font-medium">{node.is_public ? 'Public' : 'Private'}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6"><StatusBadge status={node.status} /></td>
                <td className="py-4 px-6"><span className="text-sm text-white/60 font-mono">{node.ipAddress}</span></td>
                <td className="py-4 px-6"><span className="text-sm text-white/60">{node.version || '-'}</span></td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-linear-to-r from-[#00BFA5] to-[#F7931A] rounded-full transition-all" style={{ width: `${Math.max(Math.min((node.storage_usage_percent || 0) * 100, 100), (node.storage_usage_percent || 0) > 0 ? 2 : 0)}%` }} /></div>
                    <span className="text-xs text-white/40 font-mono">{formatPercentage(node.storage_usage_percent)}</span>
                  </div>
                </td>
                <td className="py-4 px-6"><span className="text-sm text-white/60">{node.uptimeFormatted}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {processedNodes.length > 0 && (
        <div className="px-4 sm:px-6 py-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <span className="text-[10px] sm:text-xs text-white/40">{startIndex + 1}-{endIndex} of {processedNodes.length}</span>
            <select value={pageSize} onChange={(e) => handlePageSizeChange(Number(e.target.value))} className="px-2 sm:px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] sm:text-xs text-white/60 focus:outline-none focus:border-[#00BFA5]/50">
              {PAGE_SIZE_OPTIONS.map(size => <option key={size} value={size}>{size}/page</option>)}
            </select>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => handlePageChange(1)} disabled={validCurrentPage === 1} className="p-1.5 sm:p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"><span className="material-symbols-outlined" style={{ fontSize: '16px' }}>first_page</span></button>
            <button onClick={() => handlePageChange(validCurrentPage - 1)} disabled={validCurrentPage === 1} className="p-1.5 sm:p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"><span className="material-symbols-outlined" style={{ fontSize: '16px' }}>chevron_left</span></button>
            <div className="flex items-center gap-0.5 sm:gap-1 mx-1 sm:mx-2">
              {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
                const pageNum = totalPages <= 3 ? i + 1 : validCurrentPage <= 2 ? i + 1 : validCurrentPage >= totalPages - 1 ? totalPages - 2 + i : validCurrentPage - 1 + i;
                return <button key={pageNum} onClick={() => handlePageChange(pageNum)} className={`min-w-[28px] sm:min-w-[32px] h-7 sm:h-8 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${validCurrentPage === pageNum ? 'bg-linear-to-r from-[#00BFA5] to-[#00A896] text-[#0D1B2A] shadow-[0_0_15px_rgba(0,191,165,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}>{pageNum}</button>;
              })}
            </div>
            <button onClick={() => handlePageChange(validCurrentPage + 1)} disabled={validCurrentPage === totalPages} className="p-1.5 sm:p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"><span className="material-symbols-outlined" style={{ fontSize: '16px' }}>chevron_right</span></button>
            <button onClick={() => handlePageChange(totalPages)} disabled={validCurrentPage === totalPages} className="p-1.5 sm:p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"><span className="material-symbols-outlined" style={{ fontSize: '16px' }}>last_page</span></button>
          </div>
        </div>
      )}
    </div>
  );
}
