/**
 * Share addresses for a post. Plain links: nothing from LinkedIn or X loads until a reader clicks.
 * @param {string} url    full address of the post
 * @param {string} title
 * @returns {{ linkedin: string, x: string }}
 */
export function shareLinks(url, title) {
  const linkedin = new URL('https://www.linkedin.com/sharing/share-offsite/');
  linkedin.searchParams.set('url', url);

  const x = new URL('https://x.com/intent/post');
  x.searchParams.set('text', title);
  x.searchParams.set('url', url);

  return { linkedin: linkedin.href, x: x.href };
}
