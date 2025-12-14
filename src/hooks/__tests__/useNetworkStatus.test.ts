import * as fc from 'fast-check';
import { isDataStale } from '../useNetworkStatus';

/**
 * Property 12: Data Staleness Detection
 * **Feature: xandeum-pnodes-dashboard, Property 12: Data Staleness Detection**
 * **Validates: Requirements 7.3**
 */
describe('useNetworkStatus - Property Tests', () => {
  describe('isDataStale', () => {
    const DEFAULT_THRESHOLD = 30000; // 30 seconds

    it('should return false for data updated within threshold', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: DEFAULT_THRESHOLD - 1 }),
          (ageMs) => {
            const now = Date.now();
            const dataUpdatedAt = now - ageMs;
            expect(isDataStale(dataUpdatedAt, DEFAULT_THRESHOLD)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return true for data older than threshold', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: DEFAULT_THRESHOLD + 1, max: DEFAULT_THRESHOLD * 10 }),
          (ageMs) => {
            const now = Date.now();
            const dataUpdatedAt = now - ageMs;
            expect(isDataStale(dataUpdatedAt, DEFAULT_THRESHOLD)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should respect custom threshold values', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1000, max: 60000 }), // threshold between 1s and 60s
          fc.integer({ min: 0, max: 120000 }), // age between 0 and 120s
          (threshold, ageMs) => {
            const now = Date.now();
            const dataUpdatedAt = now - ageMs;
            const result = isDataStale(dataUpdatedAt, threshold);
            
            if (ageMs > threshold) {
              expect(result).toBe(true);
            } else {
              expect(result).toBe(false);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle edge case at exactly threshold', () => {
      const now = Date.now();
      const dataUpdatedAt = now - DEFAULT_THRESHOLD;
      // At exactly threshold, should not be stale (> not >=)
      expect(isDataStale(dataUpdatedAt, DEFAULT_THRESHOLD)).toBe(false);
    });

    it('should handle future timestamps (clock skew)', () => {
      const now = Date.now();
      const futureTimestamp = now + 10000; // 10 seconds in future
      // Future timestamps should not be considered stale
      expect(isDataStale(futureTimestamp, DEFAULT_THRESHOLD)).toBe(false);
    });
  });
});
