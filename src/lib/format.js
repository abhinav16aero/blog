// Pure helpers shared by pages and components.
// Plain JS (with JSDoc types) so `npm test` can run them with Node's built-in test runner.

/**
 * Turn a label into a URL slug: "Algorithms & Data Structures" -> "algorithms-and-data-structures".
 * Letters from any script are kept ("हिंदी" stays "हिंदी"); accents are dropped from Latin letters only
 * ("Café" -> "cafe"); "+" and "#" are spelled out so "C", "C++" and "C#" stay distinct.
 * Returns "" when the label has no letters or digits at all (e.g. only an emoji).
 * @param {string} text
 * @returns {string}
 */
export function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/#/g, ' sharp ')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Estimated reading time in minutes (200 words per minute, at least 1).
 * @param {string} text
 * @returns {number}
 */
export function readingTime(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const longDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});
const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  timeZone: 'UTC',
});

/**
 * Format a date in UTC: 'long' -> "Aug 06, 2026", 'short' -> "Aug 06", 'iso' -> "2026-08-06".
 * @param {Date} date
 * @param {'long' | 'short' | 'iso'} style
 * @returns {string}
 */
export function formatDate(date, style) {
  if (style === 'iso') return date.toISOString().slice(0, 10);
  return (style === 'short' ? shortDate : longDate).format(date);
}

/**
 * Group items by UTC year, newest year first. Items keep their input order within a year.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => Date} getDate
 * @returns {{ year: string, items: T[] }[]}
 */
export function groupByYear(items, getDate) {
  /** @type {Map<string, T[]>} */
  const groups = new Map();
  for (const item of items) {
    const year = String(getDate(item).getUTCFullYear());
    const list = groups.get(year);
    if (list) list.push(item);
    else groups.set(year, [item]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([year, list]) => ({ year, items: list }));
}

/**
 * Count how often each name appears (e.g. categories or topics), most used first, ties by name.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => string[]} getNames
 * @returns {{ name: string, slug: string, count: number }[]}
 */
export function countBy(items, getNames) {
  /** @type {Map<string, { name: string, slug: string, count: number }>} */
  const counts = new Map();
  for (const item of items) {
    for (const name of getNames(item)) {
      const slug = slugify(name);
      const entry = counts.get(slug);
      if (entry) entry.count += 1;
      else counts.set(slug, { name, slug, count: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * Lowercased text the archive search box matches against.
 * @param {{ title: string, description: string, category: string, topics: string[] }} post
 * @returns {string}
 */
export function searchText({ title, description, category, topics }) {
  return [title, description, category, ...topics].join(' ').toLowerCase();
}
