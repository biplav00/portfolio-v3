# Brainstorm: QA redesign

## Problem

The current site is a dark "developer terminal" portfolio: a fake test-results window, a typed terminal and a section rail. It reads like a template, not like a particular QA engineer. It also has two real problems:
- The homepage renders no projects (`const projects: any[] = []` in `src/components/common/About.astro`).
- `src/styles/global.css` hides every scrollbar.

## Options considered

- **Themed concepts:** a site that looks like a test run, a bug hunt with planted bugs, a Playwright-style inspector/recorder, and a cinematic bug-smash intro with a hammer cursor. All were mocked. Rejected: they put a gimmick between the visitor and the content, and a QA site that's playful but heavy undermines its own message.
- **Proof-first landing page:** case studies with metrics, a brand-colour hero card, and principle cards. Rejected. The metrics couldn't be honestly quantified, and the card/pill/chip component kit read as generic AI output.
- **Simple, warm, document-style page:** chosen.

## Chosen approach

A single column of well-set text that reads like a personal page, not a landing page. The content carries it.

This is a complete redesign: nothing from the current site is kept for its own sake. What the design doesn't use is deleted in the build, not left in place.

- **Order:** name, a one-line role ("{role} in {location}"), the bio from the admin, then text links (Email · GitHub · LinkedIn · Résumé).
- **Sections:** Work (company, title and dates, with the dates hanging in the left margin on wide screens; a one-line description reads as a sentence, several lines become bullets), Things I've made, Writing (latest posts, plus All posts), Tools (the skill groups, one plain line each), Say hello (email and LinkedIn, no contact form), and a footer with RSS and a theme toggle.
- **Type and colour:** a serif text face (system serifs: Iowan, Charter or Georgia, nothing to download) on a sage palette (soft off-white paper, green-grey ink, a muted sage accent in link underlines, bullets and hover; a matching deep green-charcoal dark mode). Every text colour passes WCAG AA. No cards, pills, chips, icons or animation.
- **Theme:** follows the system light/dark setting; the toggle overrides it and is remembered in `localStorage`.
- **Empty data:** a home section with nothing in it (Work, Things I've made, Writing) is left out, not shown empty. /blog says "Nothing published yet."
- **Admin:** the same palette with a sans UI face, a left sidebar for the sections (a bar across the top on a phone), content using the full width beside it, plain tables, and errors shown on the page under the form. Three sections: Projects, Posts, About.
- **Writing posts:** in markdown, in an editor at `/admin/posts/new` and `/admin/posts/[slug]` (under `/admin`, so the middleware guards it): title, slug (filled in from the title until edited), tags, description, optional cover image URL, and the body with a live preview beside it (a Write / Preview switch on a phone). Save draft, Publish, Update, Unpublish and Delete live in an action bar that stays at the bottom of the screen. `posts.body` holds the markdown; the post page renders it to HTML on each request with one markdown library, the same one the preview uses in the browser. Raw HTML inside the markdown is escaped, not rendered. Images are links to a URL; there are no uploads. No posts exist yet, so there's nothing to convert from HTML.
- **Kept:** public routes, GitHub sign-in, the blog and RSS.

### Deleted in the build

- **Styles and components:** `global.css` is rewritten from `docs/design/base.css` and `admin.css`, with no old tokens alongside. The terminal header, section rail, contact sidebar, client-side projects loader, the old header, footer and About component, and the 404 glitch effect all go; the pages are rebuilt from the design.
- **Contacts:** the contact form, `/api/contacts`, `/api/contacts/[id]`, the admin Contacts tab, and the `contacts` table.
- **Unused columns:** `about.tagline`, `about.quick_stats`, `about.projects`, `projects.tags`, `projects.featured`. Projects come only from the `projects` table.
- **Database changes** go in a new migration (`002_…`), never by editing `001`. Dropping `contacts` deletes any messages stored there, so the build confirms that with the user before the migration runs against the live database.

Design: `docs/design/` (index.html lists every screen and state: home, writing, post, 404, the three admin sections and the post editor). Its content is the live site's admin data, fetched 2026-12-04.

## Decisions

1. **Copy:** the live admin data. Edit the bio in the admin if it should change.
2. **Tokens:** replaced outright, no old tokens kept.
3. **Contacts:** removed entirely (above).
4. **"Source and tests" link:** left out until the site's own Playwright and axe tests run in CI.
5. **Writing posts:** markdown, in the admin editor (above).

## Open question

1. **Markdown library:** pick one at build time that runs on the server and in the browser and is small (for example `marked`), added with `bun add`.
