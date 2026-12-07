import { expect, test } from 'bun:test';
import { isSlug, slugify } from '../utils/slug';
import { renderMarkdown } from './markdown';

test('renders markdown', () => {
  const html = renderMarkdown('## Hi\n\n**bold** and `code`\n\n```ts\nconst a = 1 < 2;\n```');
  expect(html).toContain('<h2>Hi</h2>');
  expect(html).toContain('<strong>bold</strong>');
  expect(html).toContain('<code>code</code>');
  expect(html).toContain('1 &lt; 2');
});

test('raw HTML is escaped, not rendered', () => {
  const html = renderMarkdown('<script>alert(1)</script>\n\nText <img src=x onerror=alert(1)>');
  expect(html).not.toContain('<script');
  expect(html).not.toContain('<img src=x');
  expect(html).toContain('&#60;script&#62;');
});

test('only safe link and image schemes survive', () => {
  expect(renderMarkdown('[x](javascript:alert(1))')).toContain('href="#"');
  expect(renderMarkdown('![x](data:text/html,hi)')).toContain('src="#"');
  expect(renderMarkdown('[x](https://example.com)')).toContain('href="https://example.com"');
  expect(renderMarkdown('[x](/blog/a)')).toContain('href="/blog/a"');
  expect(renderMarkdown('[x](mailto:a@b.c)')).toContain('href="mailto:a@b.c"');
  expect(renderMarkdown('[x](#top)')).toContain('href="#top"');
  expect(renderMarkdown('[x](../a?b=1&c=2)')).toContain('href="../a?b=1&amp;c=2"');
});

test('entity-encoded schemes are blocked', () => {
  for (const href of ['javascript&#58;alert(1)', 'javascript&colon;alert(1)', 'java&#x09;script:x'])
    expect(renderMarkdown(`[x](${href})`)).toContain('href="#"');
  expect(renderMarkdown('[x](<java\tscript:alert(1)>)')).toContain('href="#"');
});

test('slugs', () => {
  expect(slugify('Flaky tests: a product bug!')).toBe('flaky-tests-a-product-bug');
  expect(slugify('  Café — déjà vu  ')).toBe('cafe-deja-vu');
  expect(isSlug('a-post')).toBe(true);
  for (const bad of ['', 'A-Post', 'a--b', '-a', 'a/b', 'a b', 1]) expect(isSlug(bad)).toBe(false);
});

test('inline-script JSON cannot close its tag', async () => {
  const { jsonForScript } = await import('./http');
  const out = jsonForScript({ t: '</script><script>alert(1)</script>' });
  expect(out).not.toContain('</script');
  expect(JSON.parse(out).t).toBe('</script><script>alert(1)</script>');
});
