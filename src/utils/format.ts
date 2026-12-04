/** 12 November 2026 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
}

/** Nov 2026 */
export function formatMonth(date: Date): string {
  return date.toLocaleDateString('en-GB', { year: 'numeric', month: 'short' });
}

export function calculateReadTime(content: string): string {
  const words = content.split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}
