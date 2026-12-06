# Brainstorm: resume-admin

## Problem

- **The résumé is a static file.** `public/resume.pdf` ships with the build, so a new résumé needs a commit and a deploy. The admin has no way to change it.
- **Contact links take the visitor away.** On the home page, Email, GitHub, LinkedIn and Résumé open in the same tab, so the visitor leaves the portfolio.
- **Social links are hard-coded.** The email address, GitHub and LinkedIn URLs are written into `src/pages/index.astro` (links and JSON-LD). Changing one needs a deploy, none can be left out, and a new one (X, Medium, …) can't be added.

## Options considered

- **Storage:** Vercel Blob or Postgres. Blob needs a new Marketplace integration, a token and a dependency. A résumé PDF is a few hundred KB. Chosen: **Postgres**, a `bytea` column in the existing database.
- **One file or several:** chosen **several, one live**. Older versions are kept for download, and any one of them can be made live again.
- **Upload format:** multipart `FormData` or a raw PDF body. `request.formData()` is built in and carries the file name. Chosen: FormData.
- **No live résumé** (all deleted, or nothing uploaded yet): `/resume.pdf` 404s and the home page drops the Résumé link. A link that leads to a 404 is worse than no link.

## Chosen approach

- **Database** (new migration `004_resumes.sql`):
  - `resumes`: `id uuid`, `filename text`, `size int`, `data bytea`, `live boolean NOT NULL DEFAULT false`, `uploaded_at timestamptz DEFAULT now()`.
  - A unique partial index on `(live) WHERE live` lets the database itself guarantee that at most one file is live.
- **Public route** `src/pages/resume.pdf.ts`: `GET` serves the live file as `application/pdf`, `inline`, under its own file name. The URL `/resume.pdf` stays the same. It is outside `/api` and `/admin`, so it needs no session, and the middleware's 60 s CDN cache applies. `public/resume.pdf` is deleted so it can't shadow the route.
- **Admin API** (under `/api/`, so the middleware guards it):
  - `POST /api/resumes`: FormData `file`. The server refuses a file over 4 MB (Vercel caps request bodies at 4.5 MB) and anything that doesn't start with `%PDF-`. The first file uploaded goes live by itself.
  - `GET /api/resumes/[id]`: downloads any version.
  - `PUT /api/resumes/[id]`: makes that version live. It clears the old one in the same transaction.
  - `DELETE /api/resumes/[id]`: deletes a version. If it was the live one, nothing is live until another version is made live (the confirm text says so).
- **Admin screen** `/admin/resume`: a new "Résumé" entry in the sidebar, with a count. It has an "Upload PDF" button beside the heading, which opens the file picker and uploads at once. Below it is a table, newest first, with columns File, Size, Uploaded, Status (Live or nothing) and actions (Make live, Download, Delete). Messages appear in the existing snackbar: "Uploading…", "Résumé uploaded.", "Résumé is live.", "Résumé deleted.", plus the refusal reasons.
- **Links** (same migration): `about.links`, a JSONB list of `{ label, url }`, seeded with Email (`mailto:`), GitHub and LinkedIn. A list rather than fixed columns, so any network can be added.
- **Admin screen** `/admin/links`: a new "Links" entry in the sidebar, with a count. It works like the Work and Tools groups on About: one row per link (Label, URL), with Add link, Remove, and ↑ ↓ to change the order, then Save changes. `PUT /api/links` saves the whole list. Each label is required (up to 40 characters), and each URL must be `https://…` or `mailto:address`. A list holds at most 20 links. A refused row is marked invalid and the snackbar says why.
- **Home page:** the line under the intro shows every link, in the list's order, followed by Résumé when a file is live. With no links and no résumé, the line is dropped. "Say hello" uses the first `mailto:` link and the others: "Email me at x, or find me on GitHub or LinkedIn." Without an email it reads "Find me on GitHub or LinkedIn.", and with no links at all the section is dropped. JSON-LD `email` comes from the mailto link and `sameAs` from the rest.
- **New tabs:** the links to Email, GitHub, LinkedIn and Résumé, in the intro line and in "Say hello", get `target="_blank" rel="noopener noreferrer"`. The Résumé link shows only when a file is live.

## Notes

- Email opening in a new tab: a `mailto:` link with `target="_blank"` opens Gmail (or another web mail handler) in a new tab. With a desktop mail app, some browsers leave an empty tab behind.
- After deploying, upload the current résumé once: the static file is gone, so until then the site has no Résumé link.

## Decisions

1. **Storage:** Postgres.
2. **Files:** several versions, one live.
3. **Links:** their own admin screen, a free list of label + URL in a chosen order; removing a link hides it. (This replaces the first plan of three fixed fields on About.)
4. **Branch:** `feat/resume-admin` from `main`.
