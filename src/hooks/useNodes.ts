'use client';

import { useQuery } from '@tanstack/react-query';
import { getPodsWithStats } from '@/services/api';
import { PNode, PNodeDisplay, NetworkOverview } from '@/types';
import { transformNodesToDisplay, calculateNetworkOverview } from '@/utils';

const POLLING_INTERVAL = 10000; // 10 seconds

/**
 * Hook for fetching and managing pNode data
 * Uses React Query for caching, background refetch, and error handling
 */
export function useNodes() {
  const query = useQuery({
    queryKey: ['pods-with-stats'],
    queryFn: getPodsWithStats,
    refetchInterval: POLLING_INTERVAL,
    staleTime: 5000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });

  const nodes: PNode[] = query.data ?? [];
  const displayNodes: PNodeDisplay[] = transformNodesToDisplay(nodes);
  const networkOverview: NetworkOverview = calculateNetworkOverview(nodes);

  return {
    nodes,
    displayNodes,
    networkOverview,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isFetching: query.isFetching,
    refetch: query.refetch,
    dataUpdatedAt: query.dataUpdatedAt,
  };
}

/**
 * Hook for getting a single node by pubkey
 */
export function useNode(pubkey: string) {
  const { nodes, isLoading, isError, error } = useNodes();
  
  const node = nodes.find(n => n.pubkey === pubkey);
  
  return {
    node,
    isLoading,
    isError,
    error,
  };
}
