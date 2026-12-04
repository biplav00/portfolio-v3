# Development workflow

Every feature goes through three stages, in order. Don't skip ahead.

1. **Brainstorm**: write `docs/brainstorm/<slug>.md` covering the problem, options considered, the chosen approach, and open questions. Agree it with the user before moving on.
2. **Mock in HTML**: build `docs/mocks/<slug>.html`, a single self-contained static page (inline CSS, no build step, no backend) showing the UI and its key states. Copy the colours, fonts and spacing from `src/styles/global.css` so the mock matches the build. Get the user's sign-off on the mock.
3. **Development**: only now implement in `src/`, matching the approved mock.

`<slug>` is the branch name without its `feat/` prefix (branch `feat/contact-form` → `docs/brainstorm/contact-form.md`, `docs/mocks/contact-form.html`).

A PreToolUse hook (`.claude/hooks/require-mock.sh`) blocks edits under `src/` on `feat/*` branches until both files exist. Bug fixes and chores (`fix/*`, `chore/*`, etc.) are exempt.
