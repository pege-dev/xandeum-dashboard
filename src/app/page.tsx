'use client';

import { useState, useMemo, useCallback } from 'react';
import { Layout } from '@/components/layout';
import { 
  NetworkOverview, 
  PerformanceChart, 
  SystemEvents, 
  generateEventsFromNodes,
  StorageDistribution,
  AutoRefreshToggle 
} from '@/components/dashboard';
import { NodeTable, NodeDetailModal } from '@/components/nodes';
import { useNodes, useNetworkStatus, useFilteredNodes } from '@/hooks';
import { PNodeDisplay } from '@/types';
import { downloadNodesAsCSV, downloadNodesAsJSON } from '@/utils';

export default function DashboardPage() {
  const { displayNodes, networkOverview, isLoading, dataUpdatedAt, refetch } = useNodes();
  const { networkStatus, isStale } = useNetworkStatus(dataUpdatedAt);
  const { filteredNodes, query, setQuery } = useFilteredNodes(displayNodes);
  const [selectedNode, setSelectedNode] = useState<PNodeDisplay | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const systemEvents = useMemo(() => generateEventsFromNodes(displayNodes), [displayNodes]);

  const handleExport = (format: 'csv' | 'json') => {
    if (format === 'csv') downloadNodesAsCSV(filteredNodes);
    else downloadNodesAsJSON(filteredNodes);
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try { await refetch(); } 
    finally { setIsRefreshing(false); }
  }, [refetch]);

  return (
    <Layout networkStatus={networkStatus} blockNumber={12405200} onSearch={setQuery} searchQuery={query} notifications={systemEvents}>
      <div className="flex flex-col gap-4 sm:gap-5">
        {/* Network Overview */}
        <NetworkOverview data={networkOverview} isLoading={isLoading} />

        {/* Charts Row - Performance + Storage/Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="lg:col-span-2">
            <PerformanceChart isLoading={isLoading} nodes={displayNodes} />
          </div>
          <div className="flex flex-col gap-4 sm:gap-5">
            <StorageDistribution nodes={displayNodes} isLoading={isLoading} />
            <SystemEvents events={systemEvents} />
          </div>
        </div>

        {/* Node Table */}
        <div>
          <NodeTable nodes={filteredNodes} onNodeClick={setSelectedNode} onExport={handleExport} isLoading={isLoading} />
        </div>

        {/* Modal */}
        <NodeDetailModal node={selectedNode} isOpen={!!selectedNode} onClose={() => setSelectedNode(null)} />
      </div>
    </Layout>
  );
}
