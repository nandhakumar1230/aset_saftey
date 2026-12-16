# ASET College website (Next.js)

A Next.js App Router rebuild of [asetcollege.ac.in](https://asetcollege.ac.in) (a Framer site), matched page by
page at desktop (1440px), tablet (1000px) and mobile (390px): ASET's text, images, videos and links, the layout at
all three breakpoints, hover states, and the entrance, scroll-linked and looping animations (measured from the live
site rather than estimated). Every route of the live sitemap exists here.

Two deliberate differences from the live site:

- **Template demo content.** The blog articles, project case studies, and the long-form portfolio sections on
  `/about` are demo material from the Framer template's author, not ASET's. Those pages match the live layout,
  structure, line counts and motion, but use original placeholder text and placeholder images.
- **Links are reproduced as published**, including the live site's placeholder ones (e.g. `tel:+1 (555) 123-4567`,
  `designer@example.com`) and its mislabelled footer socials. Fix them in the page files and `lib/site.ts`.

## Run

```bash
npm install
npm run dev      # http://localhost:3000 (if that port is taken: npm run dev -- -p 3100)
npm run build    # static prerender of every route
npm start
```

## Routes

| Route | Source |
|---|---|
| `/` | `app/page.tsx` (main home page) |
| `/about`, `/contact`, `/faculty-name-list` | `app/<route>/page.tsx` |
| `/home2`, `/home3`, `/old-home` | alternate home-page layouts |
| `/test`, `/test-2`, `/test3`, `/components`, `/page`, `/page-2` | landing-page experiments and blank pages |
| `/blogs`, `/blogs/[slug]` | rendered from `lib/blogs.ts` (6 posts) |
| `/projects`, `/projects/[slug]` | rendered from `lib/projects.ts` (8 case studies) |

## Structure

```
app/
  layout.tsx            fonts, header, footer, media lightbox, chat widget, global behaviours
  globals.css           imports styles/fonts.css, tokens.css, base.css, components.css
  styles/pages/*.css    per-page styles, each scoped to <main class="css-NAME"> (see below)
components/
  Header, Footer, FooterMotion    site chrome; the footer's page-progress reveal and entrance animation
  CampusFilm, ChatWidget          YouTube lightbox opened by any [data-modal-open]; ASET's Collect.chat & Noupe AI chat widgets
  SiteEffects                     data-attribute behaviours: reveal, stagger, accordion, filter, carousel,
                                  tabs, scroll-linked words/progress/parallax (documented in the file)
  Marquee, Count, CampusReels     React versions of the ticker, counters and home-page reel strip
  Home*, AltHome*, About*, Contact*, TestSlideshow, MiscParallax   page sections and their motion
  BlogCard, ProjectCard, NewsletterForm
  effects/*                       page-specific behaviours
lib/
  site.ts               brand + contact data
  assets.ts             image-slot lookup (real file wins over placeholder)
  blogs.ts, projects.ts content for the templated routes
  meta.ts               per-page <title>, description, Open Graph and Twitter tags
```

### Page styles

Next.js keeps a route's CSS loaded after you navigate away, and several page stylesheets reuse the same class
names with different rules (`.acc-icon`, `.is-active`, `.btn--ghost`, …). Each file in `app/styles/pages` is
therefore scoped: every selector is prefixed with `:where(.css-NAME)`, which adds no specificity, so the cascade
is identical to the original. A page opts in with `<PageMain css="NAME">`, which renders `<main class="css-NAME">`.

### Fonts

Inter and Inter Display are self-hosted from the exact files the live site serves (`public/fonts`, `app/styles/fonts.css`).
Inter is registered as **"ASET Inter"** because the Noupe chat widget injects its own "Inter" faces after load, which
would otherwise replace ours and change text widths and line breaks. Other families come from Google Fonts / Fontshare.

### Interactions

Page markup stays server-rendered and declarative: behaviour hooks are `data-*` attributes (`data-reveal`,
`data-accordion`, `data-filter`, …) handled by `SiteEffects`, which re-initialises on every route change.
Anything that has to create elements (marquee copies, reel copies, split words, carousel dots) is rendered by
React instead of being cloned in the DOM.

## Changing content

- **Brand, phone, email, socials:** `lib/site.ts`
- **Images:** drop `public/assets/img/<slot>.jpg|png|webp` next to the placeholder `.svg` (slot names in `ASSETS.md`;
  regenerate that list with `python3 scripts/assets-manifest.py`)
- **Blog posts / projects:** edit or add entries in `lib/blogs.ts` / `lib/projects.ts`; routes are generated
  from the data. New entries need images for their slots (`blog-<slug>-cover`, `-thumb`, …; `proj-<slug>-cover`,
  `-thumb`, `-hero`, …), or placeholder SVGs with those names.
- **Logo:** `public/assets/img/brand-logo.png` (nav), `footer-logo.png` (footer), `app/icon.png` / `app/apple-icon.png`
