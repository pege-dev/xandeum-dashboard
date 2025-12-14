import * as fc from 'fast-check';
import { 
  formatBytes, 
  formatUptime, 
  formatRelativeTime,
  truncatePubkey 
} from '../formatters';

describe('formatters', () => {
  describe('formatBytes', () => {
    it('should format 0 bytes', () => {
      expect(formatBytes(0)).toBe('0 B');
    });

    it('should format bytes correctly', () => {
      expect(formatBytes(1024)).toBe('1.00 KB');
      expect(formatBytes(1048576)).toBe('1.00 MB');
      expect(formatBytes(1073741824)).toBe('1.00 GB');
    });
  });

  describe('formatUptime', () => {
    it('should format seconds', () => {
      expect(formatUptime(30)).toBe('30s');
    });

    it('should format minutes', () => {
      expect(formatUptime(120)).toBe('2m');
    });

    it('should format hours and minutes', () => {
      expect(formatUptime(3661)).toBe('1h 1m');
    });

    it('should format days and hours', () => {
      expect(formatUptime(90000)).toBe('1d 1h');
    });
  });

  /**
   * Property 3: Timestamp Relative Formatting
   * **Feature: xandeum-pnodes-dashboard, Property 3: Timestamp Relative Formatting**
   * **Validates: Requirements 2.5, 10.5**
   */
  describe('formatRelativeTime - Property Test', () => {
    it('should produce valid relative time strings for any timestamp', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: Math.floor(Date.now() / 1000) }),
          (timestamp) => {
            const now = Math.floor(Date.now() / 1000);
            const result = formatRelativeTime(timestamp, now);
            
            // Result should be a non-empty string
            expect(result.length).toBeGreaterThan(0);
            
            // Result should contain time unit or 'just now'
            const validPatterns = [
              /just now/,
              /\d+ secs? ago/,
              /\d+ mins? ago/,
              /\d+ hours? ago/,
              /\d+ days? ago/,
            ];
            
            const matchesPattern = validPatterns.some(pattern => pattern.test(result));
            expect(matchesPattern).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return "just now" for future timestamps', () => {
      const now = Math.floor(Date.now() / 1000);
      const future = now + 100;
      expect(formatRelativeTime(future, now)).toBe('just now');
    });

    it('should correctly categorize time differences', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 59 }),
          (seconds) => {
            const now = 1000000;
            const timestamp = now - seconds;
            const result = formatRelativeTime(timestamp, now);
            
            if (seconds === 0) {
              expect(result).toMatch(/just now|0 secs ago/);
            } else {
              expect(result).toMatch(/\d+ secs ago/);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('truncatePubkey', () => {
    it('should truncate long pubkeys', () => {
      const pubkey = '2asTHq4vVGazKrmEa3YTXKuYiNZBdv1cQoLc1Tr2kvaw';
      expect(truncatePubkey(pubkey, 4)).toBe('2asT...kvaw');
    });

    it('should not truncate short strings', () => {
      expect(truncatePubkey('short', 4)).toBe('short');
    });
  });
});
