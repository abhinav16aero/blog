# Personal blog

A small personal website and blog built with [Astro](https://astro.build) and
[Bulma](https://bulma.io). It has a home page, a blog with search and category
filters, post pages, category and topic pages, an About page, an RSS feed, a
sitemap, and a light/dark theme toggle.

Posts are plain markdown files. **Adding a post = adding one `.md` file.**

---

## 1. Make it yours

Everything personal lives in three places:

| File | What it controls |
| --- | --- |
| `src/site.config.ts` | Your name, tagline, short bio, avatar, social links, menu, footer, home page cards |
| `src/data/bio.md` | The paragraphs on the home page |
| `src/data/about.md` | The About page |

Then:

- Replace `public/avatar.svg` with your photo, for example `public/avatar.jpg`, and set
  `avatar: '/avatar.jpg'` in `src/site.config.ts`. A square JPG or PNG works best,
  because link previews (Twitter, LinkedIn, WhatsApp) don't show SVG images.
- Replace `public/favicon.svg` with your own icon.
- `site:` in `astro.config.mjs` is the blog's public address (`https://blog.abhinavkr.org`).
  Change it if you move to another domain: canonical links, share links, the RSS feed and
  the sitemap all use it.
- Delete the sample posts in `src/content/blog/`. Keep `_template.md`; it is ignored.

## 2. Write a post

Create a file in `src/content/blog/`. The file name becomes the URL:
`src/content/blog/my-first-post.md` → `/blogs/my-first-post/`.

```markdown
---
title: "My First Post"
description: "One or two sentences shown in the blog list and in link previews."
date: 2026-12-14
category: "Distributed Systems"
topics: ["system-design", "databases"]
draft: false
---

Write your post here in markdown.
```

- **category**: one per post. It gets its own page and a filter pill on `/blogs/`.
- **topics**: any number of tags. Each gets a page at `/topics/<topic>/`.
- **draft: true**: the post shows up while you preview locally but is left out of the live site.
- **Images**: put them in `public/images/` and use `![alt text](/images/photo.png)`.
- **Code blocks**: use fenced blocks with a language, like ```` ```python ````.

`src/content/blog/_template.md` has a ready-to-copy version of the above.

## 3. Publish

The site deploys from GitHub to Hostinger. Once the one-time setup below is done,
**every push to `main` rebuilds and redeploys the site automatically**, usually within a
minute or two.

To publish a post from the browser (no tools needed):

1. Open your repository on github.com and go to `src/content/blog/`.
2. Click **Add file → Create new file**, name it `my-post.md`, and paste the frontmatter template.
3. Write the post and click **Commit changes**.

Or from your computer:

```bash
git add src/content/blog/my-post.md
git commit -m "New post: My Post"
git push
```

### One-time setup: GitHub

```bash
cd site
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

(Create an empty repository on github.com first, without a README or .gitignore.)

### One-time setup: Hostinger (Business or Cloud plan)

1. In hPanel go to **Websites → Add Website → Node.js web app**.
2. Choose **Import Git repository**, authorize Hostinger's GitHub app for your repository, and pick the `main` branch.
3. Use these build settings:
   - Framework / application type: **Astro**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Entry file / start command: **leave empty**. The site is static.
   - Node.js version: **24**. Astro 7.4.1 needs Node 22.22 or newer.
4. Deploy, then connect your domain.

Auto-deployment is on by default for Git imports, so later pushes redeploy by themselves.

### If a deploy fails

When you publish from github.com nothing checks the post before Hostinger builds it,
so a typo in the frontmatter can stop the build, and the new post won't appear until
the build succeeds. Open the website's build or deployment log in hPanel to see the
error. The usual causes:

- **A missing field.** Every post needs `title`, `description`, `date` and `category`.
- **A bad date.** Write dates as `YYYY-MM-DD`, for example `2026-12-14`.
- **An unquoted colon.** Write `title: "Redis: a primer"`, not `title: Redis: a primer`.
- **A category or topic with no letters or numbers**, for example just an emoji.
  The error message names the post and the field.
- **A broken `---` line** at the start or end of the frontmatter.

Fix the file on github.com and commit again; the site rebuilds on its own. If you
work locally, `npm run build` shows the same errors before you push.

## Comments (Giscus)

Posts can show a comments section powered by [Giscus](https://giscus.app). Comments are
stored as GitHub Discussions in your repository: free, no ads, no tracking, and readers
sign in with GitHub. The section follows the site's light/dark toggle.

It is **off until you fill in `comments` in `src/site.config.ts`**. One-time setup:

1. Make the GitHub repository **public**. Then enable **Discussions** under
   Settings → General → Features.
2. Install the Giscus app on the repository: https://github.com/apps/giscus
3. In the repo's Discussions, create a category for comments, for example "Comments".
   Make it the **Announcement** type, so only Giscus (and you) can start new threads.
4. Open https://giscus.app, enter your repository and pick that category. In the
   generated snippet, copy `data-repo-id` and `data-category-id`.
5. Fill in all four values and push:

   ```ts
   comments: {
     repo: 'abhinav16aero/your-repo',
     repoId: 'R_kgDO...',
     category: 'Comments',
     categoryId: 'DIC_kwDO...',
   },
   ```

Each post's thread is keyed by its URL. Renaming a post's file therefore starts a new,
empty thread; the old discussion stays in GitHub.

## View counts (GoatCounter)

See how many people read each post with [GoatCounter](https://www.goatcounter.com):
free for personal sites, and it sets no cookies. The numbers are private, on your GoatCounter
dashboard; readers don't see them.

It is **off until you add your site code**:

1. Sign up at https://www.goatcounter.com/signup and pick a code, for example `abhinavkr`.
   Your dashboard is then `https://abhinavkr.goatcounter.com`.
2. In `src/site.config.ts`, set `analytics: { goatcounter: 'abhinavkr' }` and push.

Visits to the local preview are never counted. To leave out your own visits to the live site,
open `https://blog.abhinavkr.org/#toggle-goatcounter` once in each browser you use.

## 4. Work on it locally (optional)

You need Node.js 22.22 or newer.

```bash
npm install
npm run dev      # live preview at http://localhost:4321
npm run build    # build the static site into dist/
npm run preview  # serve the built dist/ locally
npm run check    # type-check
npm test         # unit tests for the date, slug, reading-time and filter helpers
```

## Project layout

```
src/
  site.config.ts        your settings
  data/bio.md           home page bio
  data/about.md         About page
  content/blog/         your posts (one .md file each)
  content.config.ts     post frontmatter schema
  pages/                routes: /, /blogs/, /blogs/<post>/, /categories/<name>/, /topics/<name>/, /about/, /rss.xml, 404
  components/           navbar, footer, cards, archive list, etc.
  layouts/BaseLayout.astro
  styles/global.scss    colors, fonts and all styling
  lib/                  helpers (dates, slugs, reading time, filtering)
public/                 files served as-is (avatar, favicon, images)
tests/                  unit tests (run with npm test)
```

## Notes

- **Versions:** Astro is pinned to `7.4.1`, the newest release that runs on Node 22.22.
  To upgrade Astro, first upgrade Node to 22.23.4 or newer, or to Node 24.
- **Bulma** is pinned to `0.9.4`. Sass may print deprecation notices for it; they are
  silenced in `astro.config.mjs` and harmless.
- **Telemetry:** Astro sends anonymous usage data by default. Run `npx astro telemetry disable`
  to turn it off on your machine.
