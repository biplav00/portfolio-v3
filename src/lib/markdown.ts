import { Marked } from 'marked';

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Post bodies are markdown. Raw HTML is shown as text, and links/images may only use
// http(s), mailto or a relative path, so a body can't inject script into the page.
const marked = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escapeHtml(text),
  },
  walkTokens(token) {
    if (token.type !== 'link' && token.type !== 'image') return;
    if (/^(https?|mailto):/i.test(token.href)) return;
    // marked keeps entities in hrefs and the browser decodes them, so `javascript&#58;` is a
    // scheme too: before the first / ? #, refuse any colon, entity, whitespace or control char.
    const head = token.href.split(/[/?#]/)[0];
    if (/[:&\s\p{Cc}]/u.test(head)) token.href = '#';
  },
});

export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false });
}
