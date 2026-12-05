// Browser side of the admin: call the API and get back the message to show on failure.
export async function send(
  method: string,
  url: string,
  body?: unknown
): Promise<{ ok: boolean; error?: string; data?: any }> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401)
      return {
        ok: false,
        error:
          'You were signed out. Sign in again in another tab, then retry; nothing here is lost.',
      };
    return res.ok
      ? { ok: true, data }
      : { ok: false, error: data.error || `The server answered ${res.status}.` };
  } catch {
    return { ok: false, error: "Couldn't reach the server. Check your connection and try again." };
  }
}

/** Wire every [data-delete="url"] button: confirm, DELETE, then reload. */
export function wireDeletes(what: string) {
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-delete]')) {
    btn.addEventListener('click', async () => {
      if (!confirm(`Delete this ${what}? This can't be undone.`)) return;
      btn.disabled = true;
      const r = await send('DELETE', btn.dataset.delete ?? '');
      if (r.ok) {
        toastAfterReload(`${what[0].toUpperCase()}${what.slice(1)} deleted.`);
        location.reload();
      } else {
        btn.disabled = false;
        toast(`Not deleted: ${r.error}`, 'err');
      }
    });
  }
}

// The snackbar (AdminLayout): one message at a time, top right.
// Success hides after 5 s (paused while hovered or focused); progress and errors stay until replaced or closed.
type Kind = '' | 'ok' | 'err';
const HIDE_AFTER_MS = 5000;
const FLASH_KEY = 'admin-toast';
let hideTimer: ReturnType<typeof setTimeout> | undefined;
let clearTimer: ReturnType<typeof setTimeout> | undefined;

const bar = () => document.querySelector<HTMLElement>('[data-snackbar]');

function startHideTimer() {
  clearTimeout(hideTimer);
  if (bar()?.dataset.kind === 'ok') hideTimer = setTimeout(closeToast, HIDE_AFTER_MS);
}

export function toast(text: string, kind: Kind = '') {
  const el = bar();
  if (!el) return;
  clearTimeout(clearTimer);
  // two live regions: polite for progress and success, assertive for errors; the other is emptied
  const [status, alert] = el.querySelectorAll('p');
  status.textContent = kind === 'err' ? '' : text;
  alert.textContent = kind === 'err' ? text : '';
  el.dataset.kind = kind;
  el.classList.add('open');
  (el.querySelector('[data-snackbar-close]') as HTMLElement).hidden = kind === '';
  startHideTimer();
}

export function closeToast() {
  const el = bar();
  if (!el?.classList.contains('open')) return;
  clearTimeout(hideTimer);
  el.classList.remove('open');
  (el.querySelector('[data-snackbar-close]') as HTMLElement).hidden = true;
  // empty the text once it has faded, so a screen reader can't find a stale message
  clearTimer = setTimeout(() => {
    for (const p of el.querySelectorAll('p')) p.textContent = '';
  }, 200);
}

/** Show a success on the next page load: for actions that reload or navigate. */
export function toastAfterReload(text: string) {
  try {
    sessionStorage.setItem(FLASH_KEY, text);
  } catch {} // storage can be blocked; the message is lost, the action isn't
}

/** Called once by AdminLayout: close button, Esc, pause on hover/focus, and any message from before a reload. */
export function initSnackbar() {
  const el = bar();
  if (!el) return;
  el.querySelector('[data-snackbar-close]')?.addEventListener('click', closeToast);
  // Esc belongs to an open dialog first
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closeToast();
  });
  el.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  el.addEventListener('mouseleave', startHideTimer);
  el.addEventListener('focusin', () => clearTimeout(hideTimer));
  el.addEventListener('focusout', startHideTimer);
  let flash: string | null = null;
  try {
    flash = sessionStorage.getItem(FLASH_KEY);
    sessionStorage.removeItem(FLASH_KEY);
  } catch {}
  if (flash) toast(flash, 'ok');
}
