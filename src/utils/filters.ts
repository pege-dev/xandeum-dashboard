import { PNode, PNodeDisplay, NodeFilters, NodeStatus } from '@/types';
import { getNodeStatus } from './nodeStatus';

/**
 * Filters nodes based on provided filter criteria
 * Uses AND logic - nodes must match ALL specified filters
 */
export function filterNodes(
  nodes: PNode[] | PNodeDisplay[], 
  filters: NodeFilters,
  now?: number
): typeof nodes {
  return nodes.filter(node => {
    // Filter by status
    if (filters.status) {
      const nodeStatus = 'status' in node 
        ? node.status 
        : getNodeStatus(node.last_seen_timestamp, now);
      if (nodeStatus !== filters.status) {
        return false;
      }
    }
    
    // Filter by version
    if (filters.version && node.version !== filters.version) {
      return false;
    }
    
    // Filter by public/private
    if (filters.isPublic !== undefined && node.is_public !== filters.isPublic) {
      return false;
    }
    
    return true;
  });
}

/**
 * Searches nodes by query string
 * Searches across pubkey, address, and version fields (case-insensitive)
 */
export function searchNodes<T extends PNode>(
  nodes: T[], 
  query: string
): T[] {
  if (!query.trim()) {
    return nodes;
  }
  
  const lowerQuery = query.toLowerCase().trim();
  
  return nodes.filter(node => {
    return (
      (node.pubkey?.toLowerCase().includes(lowerQuery) ?? false) ||
      (node.address?.toLowerCase().includes(lowerQuery) ?? false) ||
      (node.version?.toLowerCase().includes(lowerQuery) ?? false)
    );
  });
}

/**
 * Gets unique versions from node list
 */
export function getUniqueVersions(nodes: PNode[]): string[] {
  const versions = new Set(nodes.map(node => node.version));
  return Array.from(versions).sort();
}

/**
 * Counts nodes by status
 */
export function countByStatus(
  nodes: PNode[], 
  now?: number
): Record<NodeStatus, number> {
  const counts: Record<NodeStatus, number> = {
    active: 0,
    syncing: 0,
    offline: 0,
  };
  
  nodes.forEach(node => {
    const status = getNodeStatus(node.last_seen_timestamp, now);
    counts[status]++;
  });
  
  return counts;
}
