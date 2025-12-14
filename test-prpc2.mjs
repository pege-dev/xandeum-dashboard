import { PrpcClient } from 'xandeum-prpc';

async function test() {
  const ip = '192.190.136.36';
  console.log(`Connecting to ${ip}...`);
  
  const client = new PrpcClient(ip);
  
  // Log all methods
  console.log('Available methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(client)));
  
  // Try different methods
  try {
    console.log('\nTrying getPods()...');
    const pods = await client.getPods();
    console.log('getPods result:', pods);
  } catch (e) {
    console.log('getPods error:', e.message);
  }
  
  try {
    console.log('\nTrying getPodsWithStats()...');
    const podsWithStats = await client.getPodsWithStats();
    console.log('getPodsWithStats result:', podsWithStats);
  } catch (e) {
    console.log('getPodsWithStats error:', e.message);
  }
  
  // Try raw RPC call
  try {
    console.log('\nTrying raw fetch to get-pods-with-stats...');
    const response = await fetch(`http://${ip}:6000/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'get-pods-with-stats',
        id: 1
      })
    });
    const data = await response.json();
    console.log('Raw RPC result:', JSON.stringify(data, null, 2).slice(0, 500));
  } catch (e) {
    console.log('Raw RPC error:', e.message);
  }
}

test();
