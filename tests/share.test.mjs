import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shareLinks } from '../src/lib/share.js';

const url = 'https://blog.example.org/blogs/my-post/';

test('LinkedIn link carries the post address', () => {
  const link = new URL(shareLinks(url, 'My Post').linkedin);
  assert.equal(link.origin + link.pathname, 'https://www.linkedin.com/sharing/share-offsite/');
  assert.equal(link.searchParams.get('url'), url);
});

test('X link carries the title and the post address', () => {
  const link = new URL(shareLinks(url, 'My Post').x);
  assert.equal(link.origin + link.pathname, 'https://x.com/intent/post');
  assert.equal(link.searchParams.get('text'), 'My Post');
  assert.equal(link.searchParams.get('url'), url);
});

test('special characters in a title survive', () => {
  const title = 'C++ & C#: "fast" 100% + हिंदी?';
  const link = new URL(shareLinks(url, title).x);
  assert.equal(link.searchParams.get('text'), title);
  assert.equal(link.searchParams.get('url'), url);
  assert.equal(link.hash, '');
});
