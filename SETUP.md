# Setup Guide

## Prerequisites
- Bun (recommended) or Node.js 24+
- Docker (for local Postgres)

## Local Development

```bash
# 1. Start Postgres (port 5434 since 5432 may be in use)
docker-compose up -d

# 2. Set env vars
cp .env.example .env

# 3. Install dependencies
bun install

# 4. Run dev server
bun run dev
```

The site runs at `http://localhost:4321`. The Postgres database is at `localhost:5434`.

## Admin

Visit `/admin` (it opens Posts). Three sections in the sidebar:

- **Projects**: add and delete the projects shown under "Things I've made".
- **Posts**: list every post; New post or a title opens the editor at `/admin/posts/new` or `/admin/posts/<slug>`. Posts are written in markdown with a live preview, saved as drafts or published.
- **About**: name, role, location, bio, work history and tool groups.

## Database Schema

Migrations in `migrations/` run in order when the Docker container is first created. Against an existing database, run any new file yourself (`psql "$DATABASE_URL" -f migrations/<file>.sql`).

- `projects`: id, title, description, url, github, created_at
- `posts`: id, slug, title, description, body (markdown), publish_date, updated_date, tags, cover_image, draft
- `about`: one row (id = 1) with name, role, location, bio, skills, experience

## Production (Vercel)

The `postgres` package works with Vercel Postgres too. Add the Vercel Postgres integration via the Vercel dashboard — the following env vars are auto-injected:
- `POSTGRES_URL`
- `POSTGRES_URL_POOLED`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_HOST`
- `POSTGRES_DATABASE`

## Admin login (GitHub OAuth)

`/admin` and every write/private API route require a GitHub login. Only the account whose numeric id is `ADMIN_GITHUB_ID` gets in.

1. GitHub → Settings → Developer settings → OAuth Apps → New. Callback URL: `https://<your-domain>/api/auth/callback`.
2. Set `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `SESSION_SECRET` (`openssl rand -hex 32`) and `ADMIN_GITHUB_ID` in Vercel env vars.
3. For local dev, create a second OAuth app with callback `http://localhost:4321/api/auth/callback` and put its credentials in `.env`. Vercel preview URLs can't log in.

Only `/api/auth/*` is public. The site's pages read Postgres directly; the API exists for the admin.

## API Endpoints (admin session required)
- `POST /api/projects`: add a project
- `DELETE /api/projects/:id`: delete a project
- `POST /api/posts`: create a post
- `PUT /api/posts/:slug`: save a post (may change its slug; publishing stamps the publish date)
- `DELETE /api/posts/:slug`: delete a post
- `PUT /api/about`: save the about content
