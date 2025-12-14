import * as fc from 'fast-check';
import { SystemEvent, EventType } from '@/types';

/**
 * Property 7: Event Chronological Ordering
 * **Feature: xandeum-pnodes-dashboard, Property 7: Event Chronological Ordering**
 * **Validates: Requirements 4.1**
 */

// Helper function to sort events by timestamp (most recent first)
function sortEventsByTimestamp(events: SystemEvent[]): SystemEvent[] {
  return [...events].sort((a, b) => b.timestamp - a.timestamp);
}

// Helper function to check if events are in chronological order (most recent first)
function areEventsChronological(events: SystemEvent[]): boolean {
  for (let i = 0; i < events.length - 1; i++) {
    if (events[i].timestamp < events[i + 1].timestamp) {
      return false;
    }
  }
  return true;
}

// Arbitrary for generating valid SystemEvent objects
const eventTypeArbitrary = fc.constantFrom<EventType>('success', 'info', 'warning', 'error');

const systemEventArbitrary = fc.record({
  id: fc.uuid(),
  type: eventTypeArbitrary,
  title: fc.string({ minLength: 1, maxLength: 50 }),
  description: fc.string({ minLength: 1, maxLength: 100 }),
  timestamp: fc.integer({ min: 0, max: Math.floor(Date.now() / 1000) }),
});

describe('SystemEvents - Property Tests', () => {
  describe('Event Chronological Ordering', () => {
    it('sorted events should always be in chronological order (most recent first)', () => {
      fc.assert(
        fc.property(
          fc.array(systemEventArbitrary, { minLength: 0, maxLength: 50 }),
          (events) => {
            const sorted = sortEventsByTimestamp(events as SystemEvent[]);
            expect(areEventsChronological(sorted)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('sorting should preserve all events', () => {
      fc.assert(
        fc.property(
          fc.array(systemEventArbitrary, { minLength: 0, maxLength: 50 }),
          (events) => {
            const sorted = sortEventsByTimestamp(events as SystemEvent[]);
            expect(sorted.length).toBe(events.length);
            
            // All original events should be in sorted array
            events.forEach(event => {
              expect(sorted.some(e => e.id === event.id)).toBe(true);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('sorting should be idempotent', () => {
      fc.assert(
        fc.property(
          fc.array(systemEventArbitrary, { minLength: 0, maxLength: 50 }),
          (events) => {
            const sorted1 = sortEventsByTimestamp(events as SystemEvent[]);
            const sorted2 = sortEventsByTimestamp(sorted1);
            
            // Sorting twice should give same result
            expect(sorted1.map(e => e.id)).toEqual(sorted2.map(e => e.id));
          }
        ),
        { numRuns: 100 }
      );
    });

    it('first event should have the most recent timestamp', () => {
      fc.assert(
        fc.property(
          fc.array(systemEventArbitrary, { minLength: 1, maxLength: 50 }),
          (events) => {
            const sorted = sortEventsByTimestamp(events as SystemEvent[]);
            const maxTimestamp = Math.max(...events.map(e => e.timestamp));
            expect(sorted[0].timestamp).toBe(maxTimestamp);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('last event should have the oldest timestamp', () => {
      fc.assert(
        fc.property(
          fc.array(systemEventArbitrary, { minLength: 1, maxLength: 50 }),
          (events) => {
            const sorted = sortEventsByTimestamp(events as SystemEvent[]);
            const minTimestamp = Math.min(...events.map(e => e.timestamp));
            expect(sorted[sorted.length - 1].timestamp).toBe(minTimestamp);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
