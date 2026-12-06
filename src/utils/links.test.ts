import { expect, test } from 'bun:test';
import { emailOf, parseLinks } from './links';

test('accepts https and mailto links, trimmed', () => {
  expect(
    parseLinks([
      { label: ' GitHub ', url: 'https://github.com/x ' },
      { label: 'Email', url: 'mailto:a@b.co' },
    ])
  ).toEqual([
    { label: 'GitHub', url: 'https://github.com/x' },
    { label: 'Email', url: 'mailto:a@b.co' },
  ]);
  expect(parseLinks([])).toEqual([]);
});

test('refuses bad rows and names them', () => {
  expect(parseLinks([{ label: 'GitHub', url: 'github.com/x' }])).toBe(
    "GitHub's URL must start with https:// or mailto:."
  );
  expect(parseLinks([{ label: 'X', url: 'javascript:alert(1)' }])).toBe(
    "X's URL must start with https:// or mailto:."
  );
  expect(parseLinks([{ label: 'Mail', url: 'mailto:nope' }])).toBe(
    "Mail's URL must start with https:// or mailto:."
  );
  expect(parseLinks([{ label: '', url: 'https://a.co' }])).toBe(
    'Link 1 needs a label of up to 40 characters.'
  );
  expect(parseLinks('x')).toBe('Send up to 20 links.');
  expect(parseLinks(Array(21).fill({ label: 'a', url: 'https://a.co' }))).toBe(
    'Send up to 20 links.'
  );
});

test('emailOf finds the first mailto', () => {
  expect(
    emailOf([
      { label: 'G', url: 'https://g.co' },
      { label: 'E', url: 'mailto:a@b.co' },
    ])
  ).toBe('a@b.co');
  expect(emailOf([])).toBeUndefined();
});
