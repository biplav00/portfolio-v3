# Project conventions

- **Bun only.** Use `bun add` / `bun run` / `bunx`; never npm, yarn or pnpm. `bun.lock` is the only lockfile.
- **Conventional Commits** (`feat:`, `fix:`, `chore:`…). semantic-release derives versions from them; a malformed message means a missed or wrong release.
- **DB-backed pages render on demand.** Any page or endpoint that queries Postgres keeps `export const prerender = false`, so `astro build` never needs a database.
- **Auth lives in `src/middleware.ts`.** Everything under `/api/` and `/admin/` requires a session unless `isPublicRoute` (`src/lib/auth.ts`) exempts it. Put new write or admin endpoints under those paths, never add to the public allowlist without asking, and never add a second auth check that bypasses the middleware.
- **Schema changes are new migrations.** Add the next numbered file in `migrations/`; never edit one that exists (a hook enforces this).
- **HTML mocks use the real design.** Copy the colours, fonts and spacing from `src/styles/global.css` into `docs/mocks/*.html` so the approved mock matches the build.
