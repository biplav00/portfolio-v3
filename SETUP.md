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
