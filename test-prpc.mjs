import { PrpcClient } from 'xandeum-prpc';

const ips = [
  '192.190.136.36',
  '192.190.136.37', 
  '192.190.136.38',
  '173.212.203.145',
];

async function test() {
  for (const ip of ips) {
    console.log(`\nTrying ${ip}...`);
    try {
      const client = new PrpcClient(ip);
      const pods = await client.getPods();
      console.log(`SUCCESS! Got ${pods.length} pods from ${ip}`);
      console.log('Sample pod:', JSON.stringify(pods[0], null, 2));
      return;
    } catch (error) {
      console.log(`Failed: ${error.message}`);
    }
  }
  console.log('\nAll IPs failed');
}

test();
