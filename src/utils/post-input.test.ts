import { expect, test } from 'bun:test';
import { parsePost } from './post-input';

const ok = {
  title: ' A post ',
  slug: 'a-post',
  description: 'One line',
  body: '# Hi',
  tags: ['CI', ' '],
  coverImage: '',
  draft: false,
};

test('accepts and cleans a valid post', () => {
  expect(parsePost(ok)).toEqual({
    title: 'A post',
    slug: 'a-post',
    description: 'One line',
    body: '# Hi',
    tags: ['ci'],
    coverImage: null,
    draft: false,
  });
});

test('a draft may be bare; a published post needs a description', () => {
  expect(typeof parsePost({ title: 'T', slug: 't', draft: true })).toBe('object');
  expect(parsePost({ title: 'T', slug: 't', draft: false })).toBe(
    'Add a description before publishing.'
  );
});

test('rejects bad input', () => {
  expect(typeof parsePost({ ...ok, title: '  ' })).toBe('string');
  expect(typeof parsePost({ ...ok, slug: 'Bad Slug' })).toBe('string');
  expect(typeof parsePost({ ...ok, coverImage: 'javascript:alert(1)' })).toBe('string');
  expect(typeof parsePost({ ...ok, coverImage: '//evil.example/x.png' })).toBe('string');
  expect(typeof parsePost({ ...ok, tags: 'ci' })).toBe('string');
  expect(typeof parsePost({ ...ok, draft: 'no' })).toBe('string');
  expect(typeof parsePost({ ...ok, coverImage: 'https://example.com/a.png' })).toBe('object');
  expect(typeof parsePost({ ...ok, coverImage: '/images/a.png' })).toBe('object');
});

test('size limits', () => {
  expect(typeof parsePost({ ...ok, title: 'x'.repeat(201) })).toBe('string');
  expect(typeof parsePost({ ...ok, description: 'x'.repeat(301) })).toBe('string');
  expect(typeof parsePost({ ...ok, body: 'x'.repeat(100_001) })).toBe('string');
  expect(typeof parsePost({ ...ok, tags: Array(21).fill('a') })).toBe('string');
  expect(typeof parsePost({ ...ok, tags: ['x'.repeat(41)] })).toBe('string');
  expect(typeof parsePost({ ...ok, coverImage: `https://a.test/${'x'.repeat(2048)}` })).toBe(
    'string'
  );
  expect(typeof parsePost({ ...ok, body: 'x'.repeat(100_000) })).toBe('object');
});
