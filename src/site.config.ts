// ─────────────────────────────────────────────────────────────────────────────
//  YOUR SITE SETTINGS
//  Everything personal lives here (plus src/data/bio.md and src/data/about.md).
//  Replace every "Your Name" / "your-handle" placeholder with your own details.
// ─────────────────────────────────────────────────────────────────────────────

export type IconName =
  | 'github'
  | 'twitter'
  | 'linkedin'
  | 'youtube'
  | 'instagram'
  | 'mail'
  | 'rss'
  | 'arrow-up-right'
  | 'sun'
  | 'moon'
  | 'search';

export interface SocialLink {
  label: string;
  url: string;
  icon: IconName;
  /** Optional audience size shown on the home page, e.g. "12k". */
  count?: string;
}

export interface FooterLink {
  label: string;
  href: string;
  /** Small monospace note shown after the label, e.g. "Essays". */
  hint?: string;
  /** Opens in a new tab with a ↗ arrow. */
  external?: boolean;
  /** Styled as the orange RSS link. */
  rss?: boolean;
}

export interface ExploreCard {
  tag: string;
  title: string;
  href: string;
  description: string;
  action: string;
  /** Show the number of published posts as this card's count. */
  showPostCount?: boolean;
}

const socials: SocialLink[] = [
  { label: 'GitHub', url: 'https://github.com/abhinav16aero', icon: 'github' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/abhinav16aero', icon: 'linkedin' },
  // { label: 'Twitter', url: 'https://x.com/your-handle', icon: 'twitter' },
];

/** Leave empty to hide the email link in the footer. */
const email = 'anu55abhi@gmail.com';

const exploreCards: ExploreCard[] = [
  {
    tag: 'Long-form',
    title: 'Blogs',
    href: '/blogs/',
    description: 'In-depth essays on LLM inference, KV caching, and systems.',
    action: 'View blogs',
    showPostCount: true,
  },
  {
    tag: 'Profile',
    title: 'About',
    href: '/about/',
    description: 'Who I am, what I work on, and how to reach me.',
    action: 'Read more',
  },
];

const footer: { heading: string; links: FooterLink[] }[] = [
  {
    heading: 'Writing',
    links: [
      { label: 'Blogs', href: '/blogs/', hint: 'Essays' },
      { label: 'RSS Feed', href: '/rss.xml', rss: true },
    ],
  },
  {
    heading: 'About',
    links: [
      { label: 'About', href: '/about/', hint: 'Bio' },
      ...(email ? [{ label: 'Email', href: `mailto:${email}` }] : []),
    ],
  },
  {
    heading: 'Elsewhere',
    links: socials.map((s) => ({ label: s.label, href: s.url, external: true })),
  },
];

export const site = {
  /** Shown in the top-left of every page, the footer, and browser tabs. */
  name: 'Abhinav Kumar',
  /** Used in the home page greeting: "Hey, I am …". */
  firstName: 'Abhinav',
  /** Red line under the greeting on the home page. */
  tagline: 'llm inference, kv caches, and systems. always measuring.',
  /** Default description for search engines and link previews. */
  description: 'Blog of Abhinav Kumar: essays on LLM inference, KV caching, and systems.',
  /** Two-line bio shown beside posts and on the About page. */
  shortBio:
    'Engineer working on LLM inference.',
  /** Your photo, in /public. A square JPG or PNG works best for link previews. */
  avatar: '/avatar.svg',
  email,
  socials,

  nav: [
    { label: 'Blogs', href: '/blogs/' },
    { label: 'About', href: '/about/' },
  ],

  blog: {
    title: 'Blogs',
    description: 'Long-form essays on LLM inference, KV caching, transformers, and distributed systems.',
    singular: 'essay',
    plural: 'essays',
  },

  explore: {
    title: 'Explore Work & Writings',
    subtitle: 'Everything I write and share in the open.',
    cards: exploreCards,
  },

  footer,

  /**
   * Comments below each post, powered by Giscus (stored as GitHub Discussions in your repo).
   * Stays off until all four values are filled in. See "Comments (Giscus)" in README.md:
   * get repoId and categoryId from https://giscus.app after enabling Discussions on the repo.
   */
  // comments: {
  //   repo: '', // e.g. 'abhinav16aero/blog'
  //   repoId: '',
  //   category: '', // e.g. 'Comments'
  //   categoryId: '',
  // },

  comments: {
        data-repo="abhinav16aero/blog"
        data-repo-id="R_kgDOWTiCTQ"
        data-category="Comments"
        data-category-id="DIC_kwDOWTiCTc4DNedk"
        data-mapping="specific"
        data-term="Comments"
        data-strict="0"
        data-reactions-enabled="1"
        data-emit-metadata="0"
        data-input-position="bottom"
        data-theme="preferred_color_scheme"
        data-lang="en"
        data-loading="lazy"
        crossorigin="anonymous"
      },
};
