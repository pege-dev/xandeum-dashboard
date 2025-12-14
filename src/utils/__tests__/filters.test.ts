import * as fc from 'fast-check';
import { filterNodes, searchNodes } from '../filters';
import { PNode, NodeFilters } from '@/types';

// Arbitrary for generating valid PNode objects
const hexChar = fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f');
const hexString = fc.array(hexChar, { minLength: 32, maxLength: 44 }).map(arr => arr.join(''));

const pNodeArbitrary = fc.record({
  address: fc.ipV4().chain(ip => fc.integer({ min: 1000, max: 65535 }).map(port => `${ip}:${port}`)),
  is_public: fc.boolean(),
  last_seen_timestamp: fc.integer({ min: Math.floor(Date.now() / 1000) - 600, max: Math.floor(Date.now() / 1000) }),
  pubkey: hexString,
  rpc_port: fc.integer({ min: 1000, max: 65535 }),
  storage_committed: fc.integer({ min: 0, max: 1000000000 }),
  storage_usage_percent: fc.double({ min: 0, max: 1 }),
  storage_used: fc.integer({ min: 0, max: 1000000000 }),
  uptime: fc.integer({ min: 0, max: 86400 * 365 }),
  version: fc.constantFrom('0.6.0', '0.7.0', '0.7.1', '0.8.0'),
});

/**
 * Property 5: Node Filtering Correctness
 * **Feature: xandeum-pnodes-dashboard, Property 5: Node Filtering Correctness**
 * **Validates: Requirements 2.7**
 */
describe('filters - Property Tests', () => {
  describe('filterNodes', () => {
    it('should return all nodes when no filters are applied', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 0, maxLength: 50 }),
          (nodes) => {
            const result = filterNodes(nodes as PNode[], {});
            expect(result.length).toBe(nodes.length);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('filtered results should only contain nodes matching version filter', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          fc.constantFrom('0.6.0', '0.7.0', '0.7.1', '0.8.0'),
          (nodes, version) => {
            const filters: NodeFilters = { version };
            const result = filterNodes(nodes as PNode[], filters);
            
            // All results should have the specified version
            result.forEach(node => {
              expect(node.version).toBe(version);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('filtered results should only contain nodes matching isPublic filter', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          fc.boolean(),
          (nodes, isPublic) => {
            const filters: NodeFilters = { isPublic };
            const result = filterNodes(nodes as PNode[], filters);
            
            // All results should have the specified is_public value
            result.forEach(node => {
              expect(node.is_public).toBe(isPublic);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('filtered result count should be less than or equal to original count', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 0, maxLength: 50 }),
          fc.record({
            version: fc.option(fc.constantFrom('0.6.0', '0.7.0', '0.7.1', '0.8.0'), { nil: undefined }),
            isPublic: fc.option(fc.boolean(), { nil: undefined }),
          }),
          (nodes, filters) => {
            const result = filterNodes(nodes as PNode[], filters as NodeFilters);
            expect(result.length).toBeLessThanOrEqual(nodes.length);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property 10: Search Result Accuracy
   * **Feature: xandeum-pnodes-dashboard, Property 10: Search Result Accuracy**
   * **Validates: Requirements 5.1**
   */
  describe('searchNodes', () => {
    it('should return all nodes for empty query', () => {
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 0, maxLength: 50 }),
          (nodes) => {
            const result = searchNodes(nodes as PNode[], '');
            expect(result.length).toBe(nodes.length);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('search results should only contain nodes where query matches pubkey, address, or version', () => {
      const searchQueryChar = fc.constantFrom('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.');
      const searchQuery = fc.array(searchQueryChar, { minLength: 1, maxLength: 5 }).map(arr => arr.join(''));
      
      fc.assert(
        fc.property(
          fc.array(pNodeArbitrary, { minLength: 1, maxLength: 50 }),
          searchQuery,
          (nodes, query) => {
            const result = searchNodes(nodes as PNode[], query);
            const lowerQuery = query.toLowerCase();
            
            // All results should contain the query in at least one searchable field
            result.forEach(node => {
              const matches = 
                node.pubkey.toLowerCase().includes(lowerQuery) ||
                node.address.toLowerCase().includes(lowerQuery) ||
                node.version.toLowerCase().includes(lowerQuery);
              expect(matches).toBe(true);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('search should be case-insensitive', () => {
      const nodes: PNode[] = [{
        address: '192.168.1.1:9001',
        is_public: true,
        last_seen_timestamp: Math.floor(Date.now() / 1000),
        pubkey: 'ABCdef123',
        rpc_port: 6000,
        storage_committed: 100,
        storage_usage_percent: 0.5,
        storage_used: 50,
        uptime: 3600,
        version: '0.7.0',
      }];

      expect(searchNodes(nodes, 'abc').length).toBe(1);
      expect(searchNodes(nodes, 'ABC').length).toBe(1);
      expect(searchNodes(nodes, 'AbC').length).toBe(1);
    });
  });
});
