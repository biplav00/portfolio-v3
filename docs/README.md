# Docs

- `REVIEW_2026-09-05.md` — Multi-persona audit 2026-09-05 (Frontend, Perf/SEO, Security, UX/Content, Maintainability) with consolidated P0/P1/P2 roadmap (`src/layouts/BaseLayout.astro:1-169`, `vercel.json:12`, `src/content.config.ts:4-51`, etc.)
- `CMS_PLAN.md` — Simple CMS plan: Sveltia CMS (`public/admin/`) git-based, no DB, static Vercel. `config.yml` mirrors `src/content.config.ts` schemas for `posts` + `about/main.json`.
- `CMS_GUIDE.md` — (next) authoring how-to for `/admin` (draft/publish, images to `/public/images`).

## Quick start
```bash
bun install
bun run dev        # :4321
bun run build      # static to dist/
bun run lint       # biome check .
```

Content:
- Edit `src/content/about/main.json` (validated by `src/content.config.ts:17`) or via `/admin` → About → Main
- Posts: `src/content/posts/*.mdx` frontmatter `title/description/publishDate/updatedDate/tags/coverImage/draft` (`src/content.config.ts:6-14`), rendered by `src/pages/blog/[slug].astro:22` + listed by `src/pages/blog/[...page].astro:1-44` via `src/utils/posts.ts:5`
- Drafts: `src/content/drafts/` (outside collection) or `draft:true` in posts — see `CMS_PLAN.md` workflow choice

Admin: `https://biplavsubedi.com.np/admin/` (after OAuth app env set) commits via GitHub API → Vercel auto-deploy.

