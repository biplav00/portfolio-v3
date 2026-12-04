import { expect, test } from 'bun:test';
import { isAllowedOrigin, isPublicRoute, isValidSession, makeSession } from './auth';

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
  expect(isPublicRoute('POST', u('/api/contacts'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/projects'))).toBe(false);
  expect(isPublicRoute('DELETE', u('/api/projects/1'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/posts'))).toBe(false);
  expect(isPublicRoute('PUT', u('/api/posts/a'))).toBe(false);
  expect(isPublicRoute('PUT', u('/api/about'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/authx'))).toBe(false);
  expect(isPublicRoute('GET', u('/api/auth/login'))).toBe(true);
  expect(isPublicRoute('GET', u('/admin'))).toBe(false);
});

test('api writes need this site as Origin', () => {
  const url = u('/api/posts');
  expect(isAllowedOrigin('GET', null, url)).toBe(true);
  expect(isAllowedOrigin('POST', 'https://x.test', url)).toBe(true);
  expect(isAllowedOrigin('PUT', 'https://evil.test', url)).toBe(false);
  expect(isAllowedOrigin('DELETE', null, url)).toBe(false);
  expect(isAllowedOrigin('POST', 'null', url)).toBe(false);
  expect(isAllowedOrigin('POST', 'https://x.test.evil.test', url)).toBe(false);
});
