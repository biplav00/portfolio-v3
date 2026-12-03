import { expect, test } from 'bun:test';
import { isPublicRoute, isValidSession, makeSession } from './auth';

const u = (path: string) => new URL(`https://x.test${path}`);

test('session round-trip, tamper, expiry, wrong secret', () => {
  const s = makeSession('secret');
  expect(isValidSession(s, 'secret')).toBe(true);
  expect(isValidSession(s, 'other')).toBe(false);
  expect(isValidSession(s, undefined)).toBe(false);
  expect(isValidSession(`9${s}`, 'secret')).toBe(false);
  expect(isValidSession(s.slice(0, -1) + (s.endsWith('0') ? '1' : '0'), 'secret')).toBe(false);
  expect(isValidSession('garbage', 'secret')).toBe(false);
  expect(isValidSession(makeSession('secret', 0), 'secret')).toBe(false);
});

test('route access', () => {
  expect(isPublicRoute('POST', u('/api/contacts'))).toBe(true);
  expect(isPublicRoute('GET', u('/api/contacts'))).toBe(false);
  expect(isPublicRoute('DELETE', u('/api/contacts/1'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/projects'))).toBe(true);
  expect(isPublicRoute('PUT', u('/api/projects/1'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/posts'))).toBe(true);
  expect(isPublicRoute('GET', u('/api/posts?includeDrafts=true'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/postsecret'))).toBe(false);
  expect(isPublicRoute('PUT', u('/api/about'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/auth/login'))).toBe(true);
  expect(isPublicRoute('GET', u('/admin'))).toBe(false);
});
