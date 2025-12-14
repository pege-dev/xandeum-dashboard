import { PNode, NetworkOverview } from '@/types';
import { getNodeStatus } from './nodeStatus';

/**
 * Calculates network overview metrics from an array of pNodes
 * - Total nodes count equals array length
 * - Total storage committed equals sum of all storage_committed values
 * - Average storage usage equals sum of storage_usage_percent divided by node count
 * - Average uptime equals sum of all uptime values divided by node count
 */
export function calculateNetworkOverview(nodes: PNode[], now?: number): NetworkOverview {
  if (nodes.length === 0) {
    return {
      totalNodes: 0,
      activeNodes: 0,
      totalStorageCommitted: 0,
      totalStorageUsed: 0,
      averageStorageUsage: 0,
      averageUptime: 0,
    };
  }

  const totalNodes = nodes.length;
  
  const activeNodes = nodes.filter(
    node => getNodeStatus(node.last_seen_timestamp, now) === 'active'
  ).length;
  
  const totalStorageCommitted = nodes.reduce(
    (sum, node) => sum + (node.storage_committed || 0), 
    0
  );
  
  const totalStorageUsed = nodes.reduce(
    (sum, node) => sum + (node.storage_used || 0), 
    0
  );
  
  const averageStorageUsage = nodes.reduce(
    (sum, node) => sum + (node.storage_usage_percent || 0), 
    0
  ) / totalNodes;
  
  const averageUptime = nodes.reduce(
    (sum, node) => sum + (node.uptime || 0), 
    0
  ) / totalNodes;

  return {
    totalNodes,
    activeNodes,
    totalStorageCommitted,
    totalStorageUsed,
    averageStorageUsage,
    averageUptime,
  };
}
