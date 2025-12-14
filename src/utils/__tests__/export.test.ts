import * as fc from 'fast-check';
import { exportToCSV, exportToJSON, parseCSV } from '../export';
import { PNode } from '@/types';

// Arbitrary for generating valid PNode objects (without special characters that break CSV)
const hexChar = fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f');
const hexString = fc.array(hexChar, { minLength: 32, maxLength: 44 }).map(arr => arr.join(''));

const pNodeArbitrary = fc.record({
  address: fc.ipV4().chain(ip => fc.integer({ min: 1000, max: 65535 }).map(port => `${ip}:${port}`)),
  is_public: fc.boolean(),
  last_seen_timestamp: fc.integer({ min: 0, max: Math.floor(Date.now() / 1000) }),
  pubkey: hexString,
  rpc_port: fc.integer({ min: 1000, max: 65535 }),
  storage_committed: fc.integer({ min: 0, max: 1000000000 }),
  storage_usage_percent: fc.double({ min: 0, max: 1 }),
  storage_used: fc.integer({ min: 0, max: 1000000000 }),
  uptime: fc.integer({ min: 0, max: 86400 * 365 }),
  version: fc.constantFrom('0.6.0', '0.7.0', '0.7.1'),
});

/**
 * Property 6: Export Data Integrity
 * **Feature: xandeum-pnodes-dashboard, Property 6: Export Data Integrity**
 * **Validates: Requirements 2.8**
 */
describe('export - Property Tests', () => {
  describe('exportToCSV', () => {
    it('should return empty string for empty array', () => {
      expect(exportToCSV([])).toBe('');
    });

    it('CSV should contain all nodes', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 20 }),
          (nodes) => {
            const csv = exportToCSV(nodes as PNode[]);
            const lines = csv.split('\n');
            
            // Should have header + data rows
            expect(lines.length).toBe(nodes.length + 1);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('CSV header should contain all field names', () => {
      const node: PNode = {
        address: '192.168.1.1:9001',
        is_public: true,
        last_seen_timestamp: 1234567890,
        pubkey: 'abc123',
        rpc_port: 6000,
        storage_committed: 100,
        storage_usage_percent: 0.5,
        storage_used: 50,
        uptime: 3600,
        version: '0.7.0',
      };

      const csv = exportToCSV([node]);
      const header = csv.split('\n')[0];
      
      Object.keys(node).forEach(key => {
        expect(header).toContain(key);
      });
    });
  });

  describe('exportToJSON', () => {
    it('should return valid JSON for any node array', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 0, maxLength: 20 }),
          (nodes) => {
            const json = exportToJSON(nodes as PNode[]);
            
            // Should be valid JSON
            expect(() => JSON.parse(json)).not.toThrow();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('JSON round-trip should preserve all data', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 20 }),
          (nodes) => {
            const json = exportToJSON(nodes as PNode[]);
            const parsed = JSON.parse(json);
            
            // Should have same number of nodes
            expect(parsed.length).toBe(nodes.length);
            
            // Each node should have all fields
            parsed.forEach((parsedNode: PNode, index: number) => {
              const original = nodes[index];
              expect(parsedNode.pubkey).toBe(original.pubkey);
              expect(parsedNode.address).toBe(original.address);
              expect(parsedNode.version).toBe(original.version);
              expect(parsedNode.is_public).toBe(original.is_public);
              expect(parsedNode.rpc_port).toBe(original.rpc_port);
              expect(parsedNode.storage_committed).toBe(original.storage_committed);
              expect(parsedNode.storage_used).toBe(original.storage_used);
              expect(parsedNode.uptime).toBe(original.uptime);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('CSV round-trip', () => {
    it('should preserve node count through CSV export/parse', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 20 }),
          (nodes) => {
            const csv = exportToCSV(nodes as PNode[]);
            const parsed = parseCSV(csv);
            
            expect(parsed.length).toBe(nodes.length);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
