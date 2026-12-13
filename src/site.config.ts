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
  { label: 'GitHub', url: 'https://github.com/your-handle', icon: 'github' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/your-handle', icon: 'linkedin' },
  { label: 'Twitter', url: 'https://x.com/your-handle', icon: 'twitter' },
];

/** Leave empty to hide the email link in the footer. */
const email = '';

const exploreCards: ExploreCard[] = [
  {
    tag: 'Long-form',
    title: 'Blogs',
    href: '/blogs/',
    description: 'In-depth essays on software engineering, systems, and what I learn along the way.',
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
  name: 'Your Name',
  /** Used in the home page greeting: "Hey, I am …". */
  firstName: 'Your Name',
  /** Red line under the greeting on the home page. */
  tagline: 'software, systems, and everything in between.',
  /** Default description for search engines and link previews. */
  description: 'Personal website and blog of Your Name: essays on software engineering and systems.',
  /** Two-line bio shown beside posts and on the About page. */
  shortBio:
    'Software engineer writing about systems, code, and the craft of building things. Replace this line in src/site.config.ts.',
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
    description: 'Long-form essays on software engineering, systems, and the things I am learning.',
    singular: 'essay',
    plural: 'essays',
  },

  explore: {
    title: 'Explore Work & Writings',
    subtitle: 'Everything I write and share in the open.',
    cards: exploreCards,
  },

  footer,
};
