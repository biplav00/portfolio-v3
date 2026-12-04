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
      if (r.ok) location.reload();
      else {
        btn.disabled = false;
        showError(r.error ?? 'Something went wrong.');
      }
    });
  }
}

/** Show an error message in the page's [data-error] slot. */
export function showError(message: string) {
  const slot = document.querySelector<HTMLElement>('[data-error]');
  if (slot) {
    slot.textContent = message;
    slot.hidden = false;
  }
}
