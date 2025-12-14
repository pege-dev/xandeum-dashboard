import * as fc from 'fast-check';
import { PNode, PNodeDisplay } from '@/types';
import { transformToDisplay } from '@/utils/nodeStatus';

/**
 * Property 13: Detail View Completeness
 * **Feature: xandeum-pnodes-dashboard, Property 13: Detail View Completeness**
 * **Validates: Requirements 10.2, 10.3, 10.4**
 */

// Arbitrary for generating valid PNode objects
const hexChar = fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f');
const hexString = fc.array(hexChar, { minLength: 32, maxLength: 44 }).map(arr => arr.join(''));

const pNodeArbitrary = fc.record({
  address: fc.ipV4().chain(ip => fc.integer({ min: 1000, max: 65535 }).map(port => `${ip}:${port}`)),
  is_public: fc.boolean(),
  last_seen_timestamp: fc.integer({ min: Math.floor(Date.now() / 1000) - 86400, max: Math.floor(Date.now() / 1000) }),
  pubkey: hexString,
  rpc_port: fc.integer({ min: 1000, max: 65535 }),
  storage_committed: fc.integer({ min: 0, max: 1000000000 }),
  storage_usage_percent: fc.double({ min: 0, max: 1, noNaN: true }),
  storage_used: fc.integer({ min: 0, max: 1000000000 }),
  uptime: fc.integer({ min: 0, max: 86400 * 365 }),
  version: fc.constantFrom('0.6.0', '0.7.0', '0.7.1', '0.8.0'),
});

describe('NodeDetailModal - Property Tests', () => {
  describe('Detail View Completeness', () => {
    it('PNodeDisplay should contain all original PNode fields', () => {
      fc.assert(
        fc.property(
          pNodeArbitrary,
          (node) => {
            const display = transformToDisplay(node as PNode);
            
            // All original fields should be preserved
            expect(display.address).toBe(node.address);
            expect(display.is_public).toBe(node.is_public);
            expect(display.last_seen_timestamp).toBe(node.last_seen_timestamp);
            expect(display.pubkey).toBe(node.pubkey);
            expect(display.rpc_port).toBe(node.rpc_port);
            expect(display.storage_committed).toBe(node.storage_committed);
            expect(display.storage_usage_percent).toBe(node.storage_usage_percent);
            expect(display.storage_used).toBe(node.storage_used);
            expect(display.uptime).toBe(node.uptime);
            expect(display.version).toBe(node.version);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('PNodeDisplay should have all required computed fields', () => {
      fc.assert(
        fc.property(
          pNodeArbitrary,
          (node) => {
            const display = transformToDisplay(node as PNode);
            
            // All computed fields should exist and be non-empty
            expect(display.status).toBeDefined();
            expect(['active', 'syncing', 'offline']).toContain(display.status);
            
            expect(display.lastSeenRelative).toBeDefined();
            expect(typeof display.lastSeenRelative).toBe('string');
            expect(display.lastSeenRelative.length).toBeGreaterThan(0);
            
            expect(display.uptimeFormatted).toBeDefined();
            expect(typeof display.uptimeFormatted).toBe('string');
            expect(display.uptimeFormatted.length).toBeGreaterThan(0);
            
            expect(display.storageCommittedFormatted).toBeDefined();
            expect(typeof display.storageCommittedFormatted).toBe('string');
            
            expect(display.storageUsedFormatted).toBeDefined();
            expect(typeof display.storageUsedFormatted).toBe('string');
            
            expect(display.ipAddress).toBeDefined();
            expect(typeof display.ipAddress).toBe('string');
            
            expect(display.port).toBeDefined();
            expect(typeof display.port).toBe('number');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('IP address and port should be correctly extracted from address', () => {
      fc.assert(
        fc.property(
          pNodeArbitrary,
          (node) => {
            const display = transformToDisplay(node as PNode);
            
            // Address format is "ip:port"
            const [expectedIp, expectedPort] = node.address.split(':');
            expect(display.ipAddress).toBe(expectedIp);
            expect(display.port).toBe(parseInt(expectedPort, 10));
          }
        ),
        { numRuns: 100 }
      );
    });

    it('storage formatted values should be human-readable', () => {
      fc.assert(
        fc.property(
          pNodeArbitrary,
          (node) => {
            const display = transformToDisplay(node as PNode);
            
            // Formatted storage should contain unit
            const validUnits = ['B', 'KB', 'MB', 'GB', 'TB'];
            const hasValidUnit = validUnits.some(unit => 
              display.storageCommittedFormatted.includes(unit) ||
              display.storageUsedFormatted.includes(unit)
            );
            expect(hasValidUnit).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('uptime formatted should contain time unit', () => {
      fc.assert(
        fc.property(
          pNodeArbitrary,
          (node) => {
            const display = transformToDisplay(node as PNode);
            
            // Uptime should contain time unit (s, m, h, d)
            const hasTimeUnit = /[smhd]/.test(display.uptimeFormatted);
            expect(hasTimeUnit).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
