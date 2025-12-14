/**
 * Formats bytes to human readable string (KB, MB, GB, TB)
 */
export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || isNaN(bytes) || bytes === 0) return '0 B';
  if (bytes < 0) return '0 B';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  
  return `${value.toFixed(2)} ${units[i]}`;
}

/**
 * Formats uptime in seconds to human readable string
 */
export function formatUptime(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || isNaN(seconds) || seconds < 0) return '0s';
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

/**
 * Formats a Unix timestamp to relative time string
 */
export function formatRelativeTime(timestamp: number, now?: number): string {
  const currentTime = now ?? Math.floor(Date.now() / 1000);
  const diff = currentTime - timestamp;
  
  if (diff < 0) return 'just now';
  if (diff < 60) return `${diff} secs ago`;
  if (diff < 3600) {
    const mins = Math.floor(diff / 60);
    return `${mins} min${mins > 1 ? 's' : ''} ago`;
  }
  if (diff < 86400) {
    const hours = Math.floor(diff / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
  const days = Math.floor(diff / 86400);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

/**
 * Truncates a pubkey for display
 */
export function truncatePubkey(pubkey: string | null | undefined, chars: number = 4): string {
  if (!pubkey) return 'Unknown';
  if (pubkey.length <= chars * 2 + 3) return pubkey;
  return `${pubkey.slice(0, chars)}...${pubkey.slice(-chars)}`;
}

/**
 * Extracts IP address from address string (IP:port format)
 */
export function extractIpAddress(address: string): string {
  const parts = address.split(':');
  return parts[0] || address;
}

/**
 * Extracts port from address string (IP:port format)
 */
export function extractPort(address: string): number {
  const parts = address.split(':');
  return parseInt(parts[1], 10) || 0;
}

/**
 * Formats a percentage value
 */
export function formatPercentage(value: number | null | undefined, decimals: number = 2): string {
  if (value === null || value === undefined || isNaN(value)) return '0.00%';
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Formats a Unix timestamp to human readable date/time
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString();
}
