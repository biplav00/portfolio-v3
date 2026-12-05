import { expect, test } from 'bun:test';
import { isIdOrder, parseProject } from './project-input';

const ok = { title: ' A ', description: ' B ', url: '', github: 'https://github.com/x/y' };
const A = '00000000-0000-4000-8000-000000000001';
const B = '00000000-0000-4000-8000-000000000002';

test('accepts and cleans a project, visible by default', () => {
  expect(parseProject(ok)).toEqual({
    title: 'A',
    description: 'B',
    url: null,
    github: 'https://github.com/x/y',
    visible: true,
  });
  expect(parseProject({ ...ok, visible: false })).toMatchObject({ visible: false });
});

test('rejects bad projects', () => {
  expect(typeof parseProject({ ...ok, title: ' ' })).toBe('string');
  expect(typeof parseProject({ ...ok, url: 'javascript:alert(1)' })).toBe('string');
  expect(typeof parseProject({ ...ok, visible: 'yes' })).toBe('string');
});

test('an order is a list of distinct uuids', () => {
  expect(isIdOrder([A, B])).toBe(true);
  expect(isIdOrder([])).toBe(true);
  expect(isIdOrder([A, A])).toBe(false);
  expect(isIdOrder([A, 'x'])).toBe(false);
  expect(isIdOrder(A)).toBe(false);
});
