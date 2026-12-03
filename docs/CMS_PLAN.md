# Simple CMS Plan — portfolio-v3

**Decision:** **Sveltia CMS** (maintained Decap successor, `sveltia/sveltia-cms` CDN) via `public/admin/` — git-based, zero adapter, MDX-native. See `docs/REVIEW_2026-09-05.md` for alternatives table.

## Why this fits
- Keeps `output: 'static'` `astro.config.mjs:13`, `src/content.config.ts:4-51` untouched, `.mdx` verbatim
- No `react`/`markdoc`/`vercel` adapter needed (Keystatic would)
- 0 JS to visitor (admin only at `/admin`), Vercel static stays (`vercel.json:16` immutable `/_astro/`)
- Best git editorial workflow: `editorial_workflow` → draft PRs → Publish merges → Vercel deploy auto
- Auth: GitHub OAuth (PKCE/`sveltia-cms-auth` worker) or PAT for solo; self-host free on Cloudflare

## File map
| Path | Purpose |
|------|---------|
| `public/admin/index.html` | Shell loading `https://unpkg.com/decap-cms@^3/dist/decap-cms.js` → Sveltia fork `https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js` (pinned to `@sveltia/cms@latest` on verify) |
| `public/admin/config.yml` | Backend `github` + collections mirror `src/content.config.ts` zod schemas |
| `public/images/` | Media folder (existing `public/images` or `public/uploads`) `public_folder: /images` |
| `vercel.json` | CSP `frame-ancestors 'self'` override for `/admin` |
| `src/content/posts/*.mdx` | Written by CMS, read by `glob` loader `src/content.config.ts:5` |
| `src/content/about/main.json` | Written via `files` collection, validated by `content.config.ts:17` |

## Collections mapping
See `public/admin/config.yml` for full config: `posts` folder collection (fields `title/description/publishDate/updatedDate/tags/coverImage/draft/body`), `about` files collection editing `src/content/about/main.json` (fields `name/role/location/bio/tagline/quickStats/skills/experience/projects`).

## Workflow choice
- **Default (implemented):** `publish_mode: editorial_workflow` enabled. Authors create post → saved as draft PR → `Ready` → `Publish` merges to `main` → Vercel builds. Also supports simple `draft: boolean` filter `src/utils/posts.ts:5` (`!data.draft`) — both can coexist (CMS flag + git workflow).
- **Alt simple:** `publish_mode: simple` + rely on `draft:true` frontmatter to hide pre-publish (no PR). Toggle via `config.yml` one-line change.

## Auth setup (manual one-time)
1. Create GitHub OAuth App `Settings → Developer settings → OAuth Apps` `callback: https://biplavsubedi.com.np/api/auth/callback` (or use hosted `sveltia-cms-auth`).
2. Set env `OAUTH_GITHUB_CLIENT_ID` / `OAUTH_GITHUB_CLIENT_SECRET` in Vercel project env (and local `.env` for `astro dev` if using local auth proxy).
3. For solo quick-start, PAT login works without OAuth app (enter token in `/admin`).

## Steps executed in this plan
- `public/admin/index.html` + `config.yml` scaffolded
- `vercel.json` CSP patched for `/admin`
- `docs/CMS_GUIDE.md` next for authoring how-to (not yet — add on next iteration if desired)

## Verification
- `bun run build` → `dist/admin/index.html` present
- `GET /admin/` 200, `GET /admin/config.yml` 200, Svelte app loads, GitHub login prompt
- Create `draft` post → file appears as `src/content/posts/<slug>.mdx` with frontmatter, `publishDate` ISO
- Edit `about/main.json` → `projects` list round-trips

## If you later prefer Keystatic
- `npx astro add react markdoc` + `npm i @keystatic/core @keystatic/astro`
- Add `keystatic.config.ts` mirroring zod, add `adapter: vercel()` in `astro.config.mjs`, migrate `.mdx` ↔ Markdoc if needed, set `storage: {kind:'github'}`. Cost + complexity noted in `docs/REVIEW_2026-09-05.md` alternatives table.

## Consolidated drafts
- Move `src/content/drafts/*.mdx` → `src/content/posts/*.mdx` with `draft: true` if adopting single-folder workflow (recommended). Keep drafts folder gitignored otherwise.
