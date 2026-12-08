import { parseDisplayDate, displayDate, dateInput, recentRange } from './dates';

test('Brazilian date editing preserves real calendar validation and the ISO API contract', () => {
  expect(dateInput('29122026')).toBe('29/12/2026');
  expect(dateInput('29/12/2026')).toBe('29/12/2026');
  expect(dateInput('2026-12-29')).toBe('29/12/2026');
  expect(dateInput('29/')).toBe('29');
  expect(parseDisplayDate('29/02/2026')).toBeNull();
  expect(parseDisplayDate('29/02/2024')).toBe('2024-02-29');
  expect(parseDisplayDate('2026-12-29')).toBe('2026-12-29');
  expect(displayDate('2026-12-29')).toBe('29/12/2026');
  expect(parseDisplayDate('')).toBe('');
});

test('recent period counts calendar days in Brazil, including the first and last day', () => {
  expect(recentRange(30, new Date('2026-12-08T01:00:00Z'))).toEqual({
    start: '2026-11-08',
    end: '2026-12-07',
  });
});
