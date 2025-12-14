import * as fc from 'fast-check';
import { isErrorMessageSafe } from '../api';

/**
 * Property 11: Error Message Safety
 * **Feature: xandeum-pnodes-dashboard, Property 11: Error Message Safety**
 * **Validates: Requirements 7.1**
 */
describe('api - Property Tests', () => {
  describe('isErrorMessageSafe', () => {
    it('should reject messages containing stack traces', () => {
      const unsafeMessages = [
        'Error at Object.run (file.js:10:5)',
        'Stack trace: Error at line 5',
        'at Function.Module._load (internal/modules/cjs/loader.js:776:14)',
      ];

      unsafeMessages.forEach(msg => {
        expect(isErrorMessageSafe(msg)).toBe(false);
      });
    });

    it('should reject messages containing localhost URLs', () => {
      const unsafeMessages = [
        'Failed to connect to localhost:6000',
        'Error: localhost:3000 refused connection',
        'http://localhost:8080/api failed',
      ];

      unsafeMessages.forEach(msg => {
        expect(isErrorMessageSafe(msg)).toBe(false);
      });
    });

    it('should reject messages containing IP addresses', () => {
      fc.assert(
        fc.property(
          fc.tuple(
            fc.integer({ min: 0, max: 255 }),
            fc.integer({ min: 0, max: 255 }),
            fc.integer({ min: 0, max: 255 }),
            fc.integer({ min: 0, max: 255 })
          ),
          ([a, b, c, d]) => {
            const message = `Failed to connect to http://${a}.${b}.${c}.${d}/api`;
            expect(isErrorMessageSafe(message)).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept safe user-friendly messages', () => {
      const safeMessages = [
        'Unable to connect to Xandeum network. Please check your connection.',
        'An unexpected error occurred. Please try again.',
        'Network request failed. Please try again later.',
        'Connection timeout. Please check your internet connection.',
      ];

      safeMessages.forEach(msg => {
        expect(isErrorMessageSafe(msg)).toBe(true);
      });
    });

    it('should reject messages containing undefined or null', () => {
      const unsafeMessages = [
        'Cannot read property of undefined',
        'null pointer exception',
        'Value is undefined',
        'Result was null',
      ];

      unsafeMessages.forEach(msg => {
        expect(isErrorMessageSafe(msg)).toBe(false);
      });
    });
  });
});
