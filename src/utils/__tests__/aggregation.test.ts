import * as fc from 'fast-check';
import { calculateNetworkOverview } from '../aggregation';
import { PNode } from '@/types';

// Arbitrary for generating valid PNode objects
const hexChar = fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f');
const hexString = fc.array(hexChar, { minLength: 32, maxLength: 44 }).map(arr => arr.join(''));

const pNodeArbitrary = fc.record({
  address: fc.string().map(s => `${s}:9001`),
  is_public: fc.boolean(),
  last_seen_timestamp: fc.integer({ min: 0, max: Math.floor(Date.now() / 1000) }),
  pubkey: hexString,
  rpc_port: fc.integer({ min: 1000, max: 65535 }),
  storage_committed: fc.integer({ min: 0, max: 1000000000 }),
  storage_usage_percent: fc.double({ min: 0, max: 1, noNaN: true }),
  storage_used: fc.integer({ min: 0, max: 1000000000 }),
  uptime: fc.integer({ min: 0, max: 86400 * 365 }),
  version: fc.string().map(s => `0.${s.length}.0`),
});

/**
 * Property 1: Network Metrics Aggregation Correctness
 * **Feature: xandeum-pnodes-dashboard, Property 1: Network Metrics Aggregation Correctness**
 * **Validates: Requirements 1.2, 1.3, 1.4, 1.6**
 */
describe('aggregation - Property Tests', () => {
  describe('calculateNetworkOverview', () => {
    it('should return zeros for empty array', () => {
      const result = calculateNetworkOverview([]);
      expect(result.totalNodes).toBe(0);
      expect(result.activeNodes).toBe(0);
      expect(result.totalStorageCommitted).toBe(0);
      expect(result.totalStorageUsed).toBe(0);
      expect(result.averageStorageUsage).toBe(0);
      expect(result.averageUptime).toBe(0);
    });

    it('total nodes count should equal array length', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          (nodes) => {
            const result = calculateNetworkOverview(nodes as PNode[]);
            expect(result.totalNodes).toBe(nodes.length);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('total storage committed should equal sum of all storage_committed values', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          (nodes) => {
            const result = calculateNetworkOverview(nodes as PNode[]);
            const expectedSum = nodes.reduce((sum, n) => sum + n.storage_committed, 0);
            expect(result.totalStorageCommitted).toBe(expectedSum);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('total storage used should equal sum of all storage_used values', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          (nodes) => {
            const result = calculateNetworkOverview(nodes as PNode[]);
            const expectedSum = nodes.reduce((sum, n) => sum + n.storage_used, 0);
            expect(result.totalStorageUsed).toBe(expectedSum);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('average storage usage should equal sum of percentages divided by count', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          (nodes) => {
            const result = calculateNetworkOverview(nodes as PNode[]);
            const expectedAvg = nodes.reduce((sum, n) => sum + n.storage_usage_percent, 0) / nodes.length;
            expect(result.averageStorageUsage).toBeCloseTo(expectedAvg, 10);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('average uptime should equal sum of uptimes divided by count', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          (nodes) => {
            const result = calculateNetworkOverview(nodes as PNode[]);
            const expectedAvg = nodes.reduce((sum, n) => sum + n.uptime, 0) / nodes.length;
            expect(result.averageUptime).toBeCloseTo(expectedAvg, 10);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('active nodes count should be less than or equal to total nodes', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          (nodes) => {
            const result = calculateNetworkOverview(nodes as PNode[]);
            expect(result.activeNodes).toBeLessThanOrEqual(result.totalNodes);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
