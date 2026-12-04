// Runs before first paint (blocking, in <head>) so the page never flashes the wrong theme. Dark unless the visitor picked light.
(() => {
  let t;
  try {
    t = localStorage.getItem('theme');
  } catch {} // storage can be blocked
  t = t === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    m.content = t === 'dark' ? '#1b1f1d' : '#f2f1eb';
  }
})();
