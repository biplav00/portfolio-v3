// Vercel Web Analytics and Speed Insights, skipped on local dev.
if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
  for (const src of ['/_vercel/insights/script.js', '/_vercel/analytics/script.js']) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = src;
    document.body.appendChild(s);
  }
}
