import { NodeStatus, PNode, PNodeDisplay } from '@/types';
import { 
  formatBytes, 
  formatUptime, 
  formatRelativeTime, 
  extractIpAddress, 
  extractPort 
} from './formatters';

// Thresholds for node status determination (in seconds)
const ACTIVE_THRESHOLD = 60;      // Within last 60 seconds
const SYNCING_THRESHOLD = 300;    // Within last 5 minutes

/**
 * Determines node status based on last_seen_timestamp
 * - active: timestamp within last 60 seconds
 * - syncing: timestamp between 60 seconds and 5 minutes ago
 * - offline: timestamp older than 5 minutes
 */
export function getNodeStatus(lastSeenTimestamp: number, now?: number): NodeStatus {
  const currentTime = now ?? Math.floor(Date.now() / 1000);
  const diff = currentTime - lastSeenTimestamp;
  
  if (diff <= ACTIVE_THRESHOLD) {
    return 'active';
  }
  if (diff <= SYNCING_THRESHOLD) {
    return 'syncing';
  }
  return 'offline';
}

/**
 * Transforms a PNode to PNodeDisplay with computed fields
 */
export function transformToDisplay(node: PNode, now?: number): PNodeDisplay {
  return {
    ...node,
    status: getNodeStatus(node.last_seen_timestamp, now),
    lastSeenRelative: formatRelativeTime(node.last_seen_timestamp, now),
    uptimeFormatted: formatUptime(node.uptime),
    storageCommittedFormatted: formatBytes(node.storage_committed),
    storageUsedFormatted: formatBytes(node.storage_used),
    ipAddress: extractIpAddress(node.address),
    port: extractPort(node.address),
  };
}

/**
 * Transforms an array of PNodes to PNodeDisplay array
 */
export function transformNodesToDisplay(nodes: PNode[], now?: number): PNodeDisplay[] {
  return nodes.map(node => transformToDisplay(node, now));
}
