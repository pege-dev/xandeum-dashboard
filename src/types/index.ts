/**
 * PNode interface matching the API response from get-pods-with-stats
 * Note: Some fields can be null in real API responses
 */
export interface PNode {
  address: string;           // "109.199.96.218:9001"
  is_public: boolean;        // true
  last_seen_timestamp: number; // Unix timestamp
  pubkey: string | null;     // "2asTHq4vVGazKrmEa3YTXKuYiNZBdv1cQoLc1Tr2kvaw" or null
  rpc_port: number;          // 6000
  storage_committed: number; // bytes (e.g., 104857600)
  storage_usage_percent: number; // 0.02486133575439453
  storage_used: number;      // bytes (e.g., 26069)
  uptime: number;            // seconds (e.g., 3271)
  version: string;           // "0.7.0"
}

/**
 * Node status based on last_seen_timestamp
 */
export type NodeStatus = 'active' | 'syncing' | 'offline';

/**
 * Extended PNode with computed display fields
 */
export interface PNodeDisplay extends PNode {
  status: NodeStatus;
  lastSeenRelative: string;  // "2 mins ago"
  uptimeFormatted: string;   // "3h 45m"
  storageCommittedFormatted: string; // "100 MB"
  storageUsedFormatted: string;      // "25.5 KB"
  ipAddress: string;         // extracted from address
  port: number;              // extracted from address
}

/**
 * Network overview aggregated metrics
 */
export interface NetworkOverview {
  totalNodes: number;
  activeNodes: number;
  totalStorageCommitted: number;
  totalStorageUsed: number;
  averageStorageUsage: number;
  averageUptime: number;
}

/**
 * JSON-RPC request format
 */
export interface PRPCRequest {
  jsonrpc: "2.0";
  method: string;
  id: number;
}

/**
 * JSON-RPC response format
 */
export interface PRPCResponse<T> {
  jsonrpc: "2.0";
  result: T;
  id: number;
  error?: {
    code: number;
    message: string;
  };
}

/**
 * Filter options for node list
 */
export interface NodeFilters {
  status?: NodeStatus;
  version?: string;
  isPublic?: boolean;
}

/**
 * System event types
 */
export type EventType = 'success' | 'info' | 'warning' | 'error';

/**
 * System event interface
 */
export interface SystemEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  timestamp: number;
}

/**
 * Time range options
 */
export type TimeRange = '24h' | '7d' | '30d';

/**
 * Chart data point
 */
export interface ChartDataPoint {
  timestamp: number;
  storageUsage: number;
  uptime: number;
}

/**
 * Network status
 */
export interface NetworkStatus {
  isOnline: boolean;
  blockNumber?: number;
  lastUpdated?: number;
}
