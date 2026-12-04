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
    if (
      (token.type === 'link' || token.type === 'image') &&
      /^[a-z][a-z0-9+.-]*:/i.test(token.href)
    ) {
      if (!/^(https?|mailto):/i.test(token.href)) token.href = '#';
    }
  },
});

export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false });
}
