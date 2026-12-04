# Development workflow

Every feature goes through three stages, in order. Don't skip ahead.

1. **Brainstorm**: write `docs/brainstorm/<slug>.md` covering the problem, options considered, the chosen approach, and open questions. Agree it with the user before moving on.
2. **Design in HTML**: build the screens in `docs/design/` (flat, no subfolder), static pages that open straight from disk (no build step, no backend). One HTML file per screen the feature touches, each showing its states (empty, long content, errors and so on) through a state switcher, and keep `docs/design/index.html` listing every screen and state, with the feature's `<slug>` named in it. Shared tokens live in `base.css` there. Use the live content where it exists and mark stand-ins as samples. Copy the colours, fonts and spacing from `src/styles/global.css` so the design matches the build. Get the user's sign-off on every screen.
3. **Development**: only now implement in `src/`, matching the approved design.

`<slug>` is the branch name without its `feat/` prefix (branch `feat/contact-form` → `docs/brainstorm/contact-form.md`, screens in `docs/design/` and `contact-form` named in `docs/design/index.html`).

A PreToolUse hook (`.claude/hooks/require-design.sh`) blocks edits under `src/` on `feat/*` branches until the brainstorm exists and `docs/design/index.html` names the slug. Bug fixes and chores (`fix/*`, `chore/*`, etc.) are exempt.
