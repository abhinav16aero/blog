import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relatedPosts } from '../src/lib/related.js';

const post = (id, date, category, topics) => ({ id, data: { date: new Date(`${date}T00:00:00Z`), category, topics } });
const ids = (posts) => posts.map((p) => p.id);

test('posts sharing the most topics come first, even when older', () => {
  const current = post('current', '2026-05-01', 'A', ['kv-cache', 'sglang', 'gpu']);
  const all = [
    post('one-shared', '2026-12-01', 'B', ['sglang']),
    current,
    post('two-shared', '2020-01-01', 'B', ['kv-cache', 'sglang']),
  ];
  assert.deepEqual(ids(relatedPosts(current, all, 2)), ['two-shared', 'one-shared']);
});

test('topics match by URL slug, so spelling differences still count', () => {
  const current = post('current', '2026-05-01', 'A', ['KV Cache']);
  const all = [post('newer', '2026-12-01', 'B', ['other']), post('same-topic', '2020-01-01', 'B', ['kv-cache'])];
  assert.deepEqual(ids(relatedPosts(current, all, 1)), ['same-topic']);
});

test('with equal topics, the same category wins', () => {
  const current = post('current', '2026-05-01', 'Databases', ['x']);
  const all = [post('newer', '2026-12-01', 'Other', ['x']), post('same-category', '2020-01-01', 'Databases', ['x'])];
  assert.deepEqual(ids(relatedPosts(current, all, 2)), ['same-category', 'newer']);
});

test('with nothing in common, the newest posts are used', () => {
  const current = post('current', '2026-05-01', 'A', ['x']);
  const all = [
    post('old', '2020-01-01', 'B', []),
    post('newest', '2026-12-01', 'C', ['z']),
    post('middle', '2024-01-01', 'D', ['y']),
  ];
  assert.deepEqual(ids(relatedPosts(current, all, 2)), ['newest', 'middle']);
});

test('the current post is never suggested', () => {
  const current = post('current', '2026-05-01', 'A', ['x']);
  assert.deepEqual(ids(relatedPosts(current, [current, post('other', '2020-01-01', 'A', ['x'])], 5)), ['other']);
});

test('a blog with a single post has nothing to suggest', () => {
  const current = post('current', '2026-05-01', 'A', ['x']);
  assert.deepEqual(relatedPosts(current, [current], 2), []);
});

test('the list passed in is not reordered', () => {
  const current = post('current', '2026-05-01', 'A', ['x']);
  const all = [post('old', '2020-01-01', 'B', []), post('new', '2026-12-01', 'B', []), current];
  relatedPosts(current, all, 2);
  assert.deepEqual(ids(all), ['old', 'new', 'current']);
});
