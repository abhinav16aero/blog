import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  slugify,
  readingTime,
  formatDate,
  groupByYear,
  countBy,
  searchText,
} from '../src/lib/format.js';

test('slugify turns "&" into "and" and joins words with dashes', () => {
  assert.equal(slugify('Algorithms & Data Structures'), 'algorithms-and-data-structures');
  assert.equal(slugify('AI Systems'), 'ai-systems');
});

test('slugify trims punctuation and strips accents', () => {
  assert.equal(slugify('  Hello, World!  '), 'hello-world');
  assert.equal(slugify('Café Notes'), 'cafe-notes');
  assert.equal(slugify('system-design'), 'system-design');
  assert.equal(slugify('Node.js'), 'node-js');
});

test('slugify keeps letters from any script, so non-Latin names get a usable slug', () => {
  assert.equal(slugify('हिंदी'), 'हिंदी');
  assert.equal(slugify('Русский язык'), 'русский-язык');
  assert.equal(slugify('中文 笔记'), '中文-笔记');
});

test('slugify spells out + and # so C, C++ and C# stay distinct', () => {
  assert.equal(slugify('C'), 'c');
  assert.equal(slugify('C++'), 'c-plus-plus');
  assert.equal(slugify('C#'), 'c-sharp');
});

test('slugify returns an empty string when there is nothing usable', () => {
  assert.equal(slugify('🚀'), '');
  assert.equal(slugify(' -- '), '');
});

test('readingTime is words / 200 rounded up, minimum 1 minute', () => {
  assert.equal(readingTime(''), 1);
  assert.equal(readingTime('one two three'), 1);
  assert.equal(readingTime(Array(200).fill('w').join(' ')), 1);
  assert.equal(readingTime(Array(201).fill('w').join(' ')), 2);
  assert.equal(readingTime(Array(1400).fill('w').join('\n')), 7);
});

test('formatDate uses UTC so the day never shifts', () => {
  const d = new Date('2026-08-06T00:00:00Z');
  assert.equal(formatDate(d, 'long'), 'Aug 06, 2026');
  assert.equal(formatDate(d, 'short'), 'Aug 06');
  assert.equal(formatDate(d, 'iso'), '2026-08-06');
});

test('groupByYear keeps input order and sorts years newest first', () => {
  const items = [
    { t: 'c', d: new Date('2026-03-01T00:00:00Z') },
    { t: 'b', d: new Date('2026-01-10T00:00:00Z') },
    { t: 'a', d: new Date('2025-12-31T00:00:00Z') },
  ];
  const groups = groupByYear(items, (i) => i.d);
  assert.deepEqual(
    groups.map((g) => [g.year, g.items.map((i) => i.t)]),
    [
      ['2026', ['c', 'b']],
      ['2025', ['a']],
    ],
  );
});

test('countBy counts names with slugs, most used first, ties by name', () => {
  const posts = [
    { topics: ['go', 'databases'] },
    { topics: ['databases'] },
    { topics: ['ai'] },
  ];
  assert.deepEqual(countBy(posts, (p) => p.topics), [
    { name: 'databases', slug: 'databases', count: 2 },
    { name: 'ai', slug: 'ai', count: 1 },
    { name: 'go', slug: 'go', count: 1 },
  ]);
});

test('searchText lowercases title, description, category and topics', () => {
  assert.equal(
    searchText({ title: 'Hello World', description: 'A First Post', category: 'Personal', topics: ['Meta', 'writing'] }),
    'hello world a first post personal meta writing',
  );
});
