# Brainstorm: project admin

## Problem

The admin Projects tab (`/admin?tab=projects`) can only add and delete:
- **No order.** The home page lists projects newest first (`ORDER BY created_at DESC`); there's no way to put the best one on top.
- **No edit.** Fixing a typo means deleting the project and adding it again.
- **No status.** Every project is on the home page; one can't be kept in the admin but hidden from the site.
- **The add form** sits permanently above the table, taking the space even when not in use.

## Options considered

- **Ordering:** drag handles, up/down buttons, or a number field per row. A number field is fiddly; up/down alone is slow for long moves. Chosen: drag handles, with up/down buttons as the keyboard and touch fallback.
- **Status:** a public lifecycle label (Active / Archived) or a visible/hidden switch. Chosen: visible/hidden. A hidden project stays in the admin but isn't on the home page.
- **Editing:** inline editing in the table rows, a separate page per project (like posts), or a dialog. Chosen: one dialog, used for both adding and editing. Four short fields don't justify a page, and table cells are too narrow to edit a description in.

## Chosen approach

- **Database** (new migration `003_project_admin.sql`, never editing earlier ones):
  - `position INTEGER NOT NULL`: the order on the home page and in the admin, lowest first. Existing rows are numbered newest first, so the site looks the same until something is moved.
  - `visible BOOLEAN NOT NULL DEFAULT true`: existing projects stay visible.
  - A new project goes to the top (`position` one below the current minimum).
- **Home page:** shows only visible projects, in `position` order.
- **Admin table:** every project, in `position` order. Each row gets a drag handle at the start, plus Move up / Move down buttons; dropping or clicking saves the new order straight away. A Status column shows Visible or Hidden and toggles with one click. Edit opens the dialog; Delete stays as it is (browser confirm).
- **Dialog:** the native `<dialog>` element (focus trap, Esc to close, no library). "Add project" in the page header opens it empty; Edit opens it filled. Fields: title, description, link, GitHub, and a "Show on the home page" checkbox. Save keeps the dialog open with the error under the buttons if the server refuses, so nothing typed is lost; on success the page reloads.
- **API** (all under `/api/`, so the middleware guards them):
  - `POST /api/projects`: unchanged fields plus optional `visible`.
  - `PUT /api/projects/[id]`: replace title, description, url, github, visible. Same validation as POST.
  - `PUT /api/projects/order`: `{ ids: [...] }` in the new order; sets `position` to each index in one transaction. Refuses unless the ids are exactly the current set, so a stale tab can't drop a project from the order.
  - `DELETE /api/projects/[id]`: unchanged.
- **Status toggle** uses the same `PUT /api/projects/[id]` with the row's current values and `visible` flipped.

Design: `docs/design/admin-projects.html` (states: empty, filled, dialog add, dialog edit, save failed, reordering) and `docs/design/home.html` unchanged apart from hidden projects not showing.

## Decisions

1. **Status:** Visible / Hidden.
2. **Ordering:** drag handles with up/down fallback, saved on drop.
3. **Branch:** `feat/project-admin` from `main`.
4. **Touch:** native drag and drop only; phones use the up/down buttons. No drag library.
5. **All hidden:** the home page drops "Things I've made", the same as having no projects.
