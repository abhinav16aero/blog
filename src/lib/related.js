import { slugify } from './format.js';

/**
 * @typedef {{ id: string, data: { date: Date, category: string, topics: string[] } }} RelatablePost
 */

/**
 * Pick posts to suggest under `current`: most shared topics first, then the same category, then the newest.
 * Posts with nothing in common are still used, newest first, so there is something to read next.
 * @template {RelatablePost} T
 * @param {T} current
 * @param {T[]} all
 * @param {number} limit
 * @returns {T[]}
 */
export function relatedPosts(current, all, limit) {
  const topics = new Set(current.data.topics.map(slugify));
  const category = slugify(current.data.category);

  return all
    .filter((post) => post.id !== current.id)
    .map((post) => ({
      post,
      shared: new Set(post.data.topics.map(slugify).filter((topic) => topics.has(topic))).size,
      sameCategory: slugify(post.data.category) === category ? 1 : 0,
    }))
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        b.sameCategory - a.sameCategory ||
        b.post.data.date.valueOf() - a.post.data.date.valueOf(),
    )
    .slice(0, limit)
    .map(({ post }) => post);
}
