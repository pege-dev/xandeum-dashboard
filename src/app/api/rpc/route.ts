import { NextRequest, NextResponse } from 'next/server';
import { PrpcClient } from 'xandeum-prpc';

// List of public pNode IPs to try
const PNODE_IPS = [
  '192.190.136.36',
  '192.190.136.37',
  '192.190.136.38',
  '192.190.136.28',
  '192.190.136.29',
  '173.212.203.145',
  '173.212.220.65',
  '161.97.97.41',
  '207.244.255.1',
];

interface PodsResponse {
  pods?: unknown[];
  total_count?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Only handle get-pods-with-stats method
    if (body.method === 'get-pods-with-stats') {
      for (const ip of PNODE_IPS) {
        try {
          console.log(`Trying pNode: ${ip}`);
          const client = new PrpcClient(ip);
          // Use getPodsWithStats() to get full data including storage metrics
          const result = await client.getPodsWithStats() as PodsResponse;
          
          // getPods() returns { pods: Pod[], total_count: number }
          const pods = result.pods;
          
          if (pods && Array.isArray(pods) && pods.length > 0) {
            console.log(`SUCCESS! Got ${pods.length} pods from ${ip}`);
            return NextResponse.json({
              jsonrpc: '2.0',
              result: pods,
              id: body.id || 1,
            });
          }
        } catch (error) {
          console.log(`Failed with ${ip}:`, error instanceof Error ? error.message : 'Unknown error');
          continue;
        }
      }
    }
    
    // All endpoints failed
    console.error('All pNode endpoints failed');
    return NextResponse.json(
      { error: 'Unable to connect to Xandeum network. All endpoints unreachable.' },
      { status: 503 }
    );
  } catch (error) {
    console.error('RPC Proxy Error:', error);
    return NextResponse.json(
      { error: 'Unable to connect to Xandeum network' },
      { status: 500 }
    );
  }
}
