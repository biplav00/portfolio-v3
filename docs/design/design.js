// Loaded blocking in <head>, so the theme is set before first paint (no flash of the wrong theme).
const root = document.documentElement;
const COLORS = { light: '#f2f1eb', dark: '#1b1f1d' };

function readTheme() {
  try { return localStorage.getItem('theme'); } catch { return null; } // storage can be blocked
}
function applyTheme(t) {
  root.dataset.theme = t;
  // keep the browser bar in step with the toggle, not just the system setting
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = COLORS[t]; });
}
applyTheme(readTheme() === 'light' ? 'light' : 'dark');

document.addEventListener('DOMContentLoaded', () => {
  // site theme toggle: the build keeps this part
  const btn = document.getElementById('theme');
  if (btn) {
    const label = () => { btn.textContent = root.dataset.theme === 'dark' ? 'Light theme' : 'Dark theme'; };
    label();
    btn.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
      try { localStorage.setItem('theme', root.dataset.theme); } catch {}
      label();
    });
  }

  // design-only from here: the bar for switching screens and states
  const SCREENS = [['home.html', 'Home'], ['blog.html', 'Writing'], ['post.html', 'Post'], ['404.html', '404'],
    ['admin-projects.html', 'Admin: projects'], ['admin-posts.html', 'Admin: posts'], ['admin-post.html', 'Admin: post editor'], ['admin-resume.html', 'Admin: résumé'], ['admin-links.html', 'Admin: links'], ['admin-about.html', 'Admin: about'], ['admin-snackbar.html', 'Admin: snackbar']];
  const here = location.pathname.split('/').pop();
  const states = (document.body.dataset.states || '').split(' ').filter(Boolean);
  const bar = document.createElement('nav');
  bar.className = 'designbar';
  bar.setAttribute('aria-label', 'Design screens and states');
  bar.innerHTML =
    `<span><a href="index.html">Design</a>: ${SCREENS.map(([f, n]) =>
      `<a href="${f}"${f === here ? ' aria-current="page"' : ''}>${n}</a>`).join(' · ')}</span>` +
    (states.length > 1 ? `<span>State: ${states.map((s) =>
      `<button type="button" data-state="${s}">${s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ')}</button>`).join(' · ')}</span>` : '');
  document.body.prepend(bar);

  // elements marked data-when="a b" show only in those states; #state in the URL picks one
  const show = (state) => {
    document.querySelectorAll('[data-when]').forEach((el) => { el.hidden = !el.dataset.when.split(' ').includes(state); });
    bar.querySelectorAll('[data-state]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.state === state));
  };
  bar.addEventListener('click', (e) => {
    const s = e.target.dataset?.state;
    if (s) { history.replaceState(null, '', '#' + s); show(s); }
  });
  const fromHash = () => show(states.includes(location.hash.slice(1)) ? location.hash.slice(1) : states[0]);
  if (states.length) { fromHash(); addEventListener('hashchange', fromHash); } // links between states only change the hash
});
