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

Visit `/admin` — one admin for everything:

- **Projects** — view, create, delete projects
- **Posts** — view, create, delete blog posts (stored in DB)
- **About** — edit name, role, bio, skills, experience, projects
- **Contacts** — view & delete contact form submissions

## Database Schema

Auto-applied when the Docker container starts:
- `contacts` — id, name, email, message, created_at
- `projects` — id, title, description, tags, url, github, featured, created_at
- `posts` — id, slug, title, description, body, publish_date, updated_date, tags, cover_image, draft
- `about` — singleton (id=1) with name, role, location, bio, tagline, quick_stats, skills, experience, projects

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

Public without login: `POST /api/contacts`, and `GET` on `/api/projects`, `/api/about`, `/api/posts` (except `?includeDrafts=true`).

## API Endpoints
- `POST /api/contacts` — Submit contact form
- `GET /api/contacts` — List contacts
- `DELETE /api/contacts/:id` — Delete contact
- `GET /api/projects` — List projects
- `POST /api/projects` — Create project
- `GET/PUT/DELETE /api/projects/:id` — Manage single project
- `GET /api/posts` — List posts
- `POST /api/posts` — Create post
- `GET/PUT/DELETE /api/posts/:slug` — Manage single post
- `GET /api/about` — Get about content
- `PUT /api/about` — Update about content
