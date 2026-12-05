# Brainstorm: snackbar

## Problem

Admin feedback is scattered across four inline spots, each wired by hand:
- **Projects / Posts lists:** a red `[data-error]` line under the page heading (`showError` in `src/lib/admin-client.ts`). On a long table it is off-screen when the failing button is at the bottom.
- **Projects:** "Saving the new order… / Order saved." under the table (`[data-order-status]`).
- **About and the post editor:** a `say()` helper, copied in both files, writing into a `[data-status]` span beside the save buttons.
- **Actions that reload** (add, edit, hide, delete a project; delete a post) say nothing on success: the page just reloads.

## Options considered

- **Library** (Sonner and similar): React-only or a dependency for ~40 lines. No.
- **Stacked toasts vs one snackbar:** the admin does one thing at a time, so a stack only shows stale messages. Chosen: one snackbar; a new message replaces the current one.
- **Position:** top-right or bottom-centre. Chosen: top-right, 1rem from the edges, at most 24rem wide; on phones it spans the top edge minus margins. While it shows it can sit over the "Add project" / "New post" button beside the heading; successes clear themselves and errors have a close button, so the button is never covered for long.
- **Carrying a success across a reload:** a `?saved=` query (what the post editor does now) or `sessionStorage`. Chosen: `sessionStorage`; one key read and cleared on load, no URL clean-up, works for every page.

## Chosen approach

- **Markup:** one `<div class="snackbar" popover="manual">` in `AdminLayout.astro`, holding the text and a close button. `popover` puts it in the top layer, so a message shown while the project dialog is open sits above its backdrop instead of under it.
- **API:** `toast(text, kind)` in `src/lib/admin-client.ts`, `kind` = `'' | 'ok' | 'err'`. Replaces `showError`, both `say()` copies and the order-status line. `toastAfterReload(text)` stores the message; `AdminLayout` shows it on the next load.
- **Timing:**
  - Success: hides after 5 s; hovering or focusing it pauses the timer.
  - Progress ("Saving…"): stays until the next message replaces it.
  - Error: stays until closed (×, or Esc) or replaced. Errors must not vanish before they are read.
- **Accessibility:** two live regions inside the snackbar, `role="status"` for progress and success and `role="alert"` for errors, so screen readers announce each once without moving focus.
- **Stays inline:** the error inside the project dialog (it belongs to the form you're filling in), `aria-invalid` on the slug field, disabled buttons while saving.
- **New success messages** (after reload): "Project added.", "Project saved.", "Project hidden." / "Project shown.", "Project deleted.", "Post deleted.". Post editor keeps "Published. It's on the site within a minute." and "Draft saved.", now via the snackbar.
- **Motion:** slides down 8 px and fades in over 200 ms, fades out over 150 ms; fade only under `prefers-reduced-motion`.
- **Colours:** from `src/styles/global.css` tokens; error uses `--danger`, success `--accent`, as the inline lines do today.

## Decisions

1. **Position:** top-right.
2. **Success timeout:** 5 s (default kept).
3. **Undo on delete:** out of scope; delete keeps the browser `confirm()`.
