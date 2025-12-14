import { PNode, PRPCRequest, PRPCResponse } from '@/types';

// Use local API proxy to avoid CORS issues
const RPC_PROXY = '/api/rpc';

/**
 * Makes a JSON-RPC call to the pRPC endpoint via local proxy
 */
async function rpcCall<T>(method: string): Promise<T> {
  const request: PRPCRequest = {
    jsonrpc: "2.0",
    method,
    id: 1
  };

  const response = await fetch(RPC_PROXY, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error('Unable to connect to Xandeum network. Please check your connection.');
  }

  const data: PRPCResponse<T> = await response.json();

  if (data.error) {
    throw new Error('An unexpected error occurred. Please try again.');
  }

  return data.result;
}

/**
 * Fetches all pNodes with stats from the gossip network
 * Uses the get-pods-with-stats JSON-RPC method
 */
export async function getPodsWithStats(): Promise<PNode[]> {
  try {
    return await rpcCall<PNode[]>('get-pods-with-stats');
  } catch (error) {
    // Sanitize error message - don't expose technical details
    if (error instanceof Error) {
      if (error.message.includes('fetch') || error.message.includes('network')) {
        throw new Error('Unable to connect to Xandeum network. Please check your connection.');
      }
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
}

/**
 * Validates that an error message is safe to display
 * Returns true if the message doesn't contain technical details
 * **Feature: xandeum-pnodes-dashboard, Property 11: Error Message Safety**
 * **Validates: Requirements 7.1**
 */
export function isErrorMessageSafe(message: string): boolean {
  const unsafePatterns = [
    /stack/i,                           // Stack traces
    /trace/i,                           // Trace information
    /localhost:\d+/,                    // localhost URLs
    /http:\/\/\d+\.\d+\.\d+\.\d+/,      // IP address URLs
    /at\s+[\w.]+\s*\(/,                 // Stack trace lines like "at Object.run ("
    /\w+\.js:\d+:\d+/,                  // File references like "file.js:10:5"
    /Error:\s*$/,                       // Empty error messages
    /undefined/i,                       // undefined values
    /null/i,                            // null values
    /internal\/modules/,                // Node.js internal paths
  ];
  
  return !unsafePatterns.some(pattern => pattern.test(message));
}
