import { expect, test } from 'bun:test';
import { checkResume, MAX_RESUME_BYTES, safeFilename } from './resume';

const pdf = (n = 10) => {
  const b = new Uint8Array(n);
  b.set(new TextEncoder().encode('%PDF-1.7'));
  return b;
};

test('accepts a PDF and refuses everything else', () => {
  expect(checkResume(pdf())).toBeNull();
  expect(checkResume(new Uint8Array())).toBe('The file is empty.');
  expect(checkResume(new TextEncoder().encode('<html>'))).toBe("That file isn't a PDF.");
  expect(checkResume(pdf(MAX_RESUME_BYTES + 1))).toBe('The file is over 4 MB.');
});

test('filenames are safe for a header', () => {
  expect(safeFilename('My CV.pdf')).toBe('My CV.pdf');
  expect(safeFilename('a"b\\c/d.PDF')).toBe('abcd.PDF');
  expect(safeFilename('résumé')).toBe('rsum.pdf');
  expect(safeFilename('\r\n')).toBe('resume.pdf');
});
