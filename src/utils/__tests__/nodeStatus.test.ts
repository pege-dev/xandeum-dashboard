import * as fc from 'fast-check';
import { getNodeStatus, transformToDisplay } from '../nodeStatus';
import { PNode } from '@/types';

/**
 * Property 4: Node Status Determination
 * **Feature: xandeum-pnodes-dashboard, Property 4: Node Status Determination**
 * **Validates: Requirements 2.6**
 */
describe('nodeStatus - Property Tests', () => {
  const ACTIVE_THRESHOLD = 60;
  const SYNCING_THRESHOLD = 300;

  describe('getNodeStatus', () => {
    it('should return "active" for timestamps within last 60 seconds', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: ACTIVE_THRESHOLD }),
          (secondsAgo) => {
            const now = 1000000;
            const timestamp = now - secondsAgo;
            const status = getNodeStatus(timestamp, now);
            expect(status).toBe('active');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return "syncing" for timestamps between 60 seconds and 5 minutes ago', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: ACTIVE_THRESHOLD + 1, max: SYNCING_THRESHOLD }),
          (secondsAgo) => {
            const now = 1000000;
            const timestamp = now - secondsAgo;
            const status = getNodeStatus(timestamp, now);
            expect(status).toBe('syncing');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return "offline" for timestamps older than 5 minutes', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: SYNCING_THRESHOLD + 1, max: 86400 }),
          (secondsAgo) => {
            const now = 1000000;
            const timestamp = now - secondsAgo;
            const status = getNodeStatus(timestamp, now);
            expect(status).toBe('offline');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should always return a valid status for any timestamp', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 10000000 }),
          fc.integer({ min: 0, max: 10000000 }),
          (timestamp, now) => {
            const status = getNodeStatus(timestamp, now);
            expect(['active', 'syncing', 'offline']).toContain(status);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('transformToDisplay', () => {
    const createMockNode = (overrides: Partial<PNode> = {}): PNode => ({
      address: '192.168.1.1:9001',
      is_public: true,
      last_seen_timestamp: Math.floor(Date.now() / 1000),
      pubkey: '2asTHq4vVGazKrmEa3YTXKuYiNZBdv1cQoLc1Tr2kvaw',
      rpc_port: 6000,
      storage_committed: 104857600,
      storage_usage_percent: 0.5,
      storage_used: 52428800,
      uptime: 3600,
      version: '0.7.0',
      ...overrides,
    });

    it('should include all original fields plus computed fields', () => {
      const node = createMockNode();
      const display = transformToDisplay(node);

      // Original fields
      expect(display.address).toBe(node.address);
      expect(display.pubkey).toBe(node.pubkey);
      expect(display.version).toBe(node.version);

      // Computed fields
      expect(display.status).toBeDefined();
      expect(display.lastSeenRelative).toBeDefined();
      expect(display.uptimeFormatted).toBeDefined();
      expect(display.storageCommittedFormatted).toBeDefined();
      expect(display.storageUsedFormatted).toBeDefined();
      expect(display.ipAddress).toBe('192.168.1.1');
      expect(display.port).toBe(9001);
    });
  });
});
