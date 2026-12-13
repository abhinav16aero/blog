import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFilter, countLabel } from '../src/lib/filter.js';

const rows = [
  { category: 'distributed-systems', search: 'a tiny guide to consistent hashing distributed systems', year: '2026' },
  { category: 'personal', search: 'hello, world personal meta writing', year: '2026' },
  { category: 'personal', search: 'why i write things down personal writing', year: '2025' },
];

test('with no filter every row is visible and the filter is inactive', () => {
  const r = applyFilter(rows, { category: 'all', query: '' });
  assert.deepEqual(r.visible, [true, true, true]);
  assert.equal(r.total, 3);
  assert.equal(r.active, false);
  assert.deepEqual(r.yearCounts, { 2026: 2, 2025: 1 });
});

test('a category shows only its rows and zeroes years left empty', () => {
  const r = applyFilter(rows, { category: 'distributed-systems', query: '' });
  assert.deepEqual(r.visible, [true, false, false]);
  assert.equal(r.total, 1);
  assert.equal(r.active, true);
  assert.deepEqual(r.yearCounts, { 2026: 1, 2025: 0 });
});

test('search ignores case and surrounding spaces', () => {
  const r = applyFilter(rows, { category: 'all', query: '  HASHING ' });
  assert.deepEqual(r.visible, [true, false, false]);
  assert.equal(r.active, true);
});

test('every search word must appear, in any order', () => {
  assert.deepEqual(applyFilter(rows, { category: 'all', query: 'hashing consistent' }).visible, [true, false, false]);
  assert.deepEqual(applyFilter(rows, { category: 'all', query: 'hashing hello' }).visible, [false, false, false]);
});

test('category and search combine (both must match)', () => {
  const r = applyFilter(rows, { category: 'personal', query: 'writing' });
  assert.deepEqual(r.visible, [false, true, true]);
  assert.equal(r.total, 2);
});

test('a whitespace-only query with "all" does not count as filtering', () => {
  assert.equal(applyFilter(rows, { category: 'all', query: '   ' }).active, false);
});

test('countLabel picks singular only for exactly one', () => {
  assert.equal(countLabel(1, 'essay', 'essays'), '1 essay');
  assert.equal(countLabel(0, 'essay', 'essays'), '0 essays');
  assert.equal(countLabel(12, 'essay', 'essays'), '12 essays');
});
