import { getCollection, type CollectionEntry } from 'astro:content';
import { countBy, readingTime, slugify } from './format.js';

export type Post = CollectionEntry<'blog'>;

/** All posts, newest first. Drafts appear in `npm run dev` but never in the built site. */
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }: Post) => import.meta.env.DEV || !data.draft);
  return posts.sort((a: Post, b: Post) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const postUrl = (post: Post) => `/blogs/${post.id}/`;
export const categoryUrl = (name: string) => `/categories/${slugify(name)}/`;
export const topicUrl = (name: string) => `/topics/${slugify(name)}/`;
export const minutesToRead = (post: Post) => readingTime(post.body ?? '');

export const getCategories = (posts: Post[]) => countBy(posts, (p) => [p.data.category]);
export const getTopics = (posts: Post[]) => countBy(posts, (p) => p.data.topics);
