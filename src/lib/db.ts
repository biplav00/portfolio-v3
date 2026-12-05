import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postgres from 'postgres';

// Load .env file manually
try {
  const envPath = join(process.cwd(), '.env');
  const envContent = readFileSync(envPath, 'utf-8');
  envContent
    .trim()
    .split('\n')
    .forEach((line) => {
      const eqIndex = line.indexOf('=');
      if (eqIndex > 0) {
        const key = line.slice(0, eqIndex).trim();
        const val = line
          .slice(eqIndex + 1)
          .trim()
          .replace(/^["']|["']$/g, '');
        if (key && !process.env[key]) {
          process.env[key] = val;
        }
      }
    });
} catch {
  // .env not found
}

const url = process.env.POSTGRES_URL || process.env.VERCEL_POSTGRES_URL || '';
// Any database off this machine is reached over TLS, even if the URL forgets ?sslmode=require.
const local = /@(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\//.test(url);
const sql = postgres(url, local ? {} : { ssl: 'require' });

export { sql };
