-- Résumé admin: PDF versions in the database, one live at /resume.pdf; the home page's links on the about row.
BEGIN;

CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  size INTEGER NOT NULL,
  data BYTEA NOT NULL,
  live BOOLEAN NOT NULL DEFAULT false,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- the database itself keeps at most one live résumé
CREATE UNIQUE INDEX IF NOT EXISTS resumes_one_live ON resumes (live) WHERE live;

-- The home page's links, in order, edited at /admin/links; seeded with the ones the page hard-coded until now.
-- Seeded only while still NULL (just added), so a re-run never brings back links you removed.
ALTER TABLE about ADD COLUMN IF NOT EXISTS links JSONB;

UPDATE about SET links = '[
  {"label": "Email", "url": "mailto:biplavsubedi0@gmail.com"},
  {"label": "GitHub", "url": "https://github.com/biplav00"},
  {"label": "LinkedIn", "url": "https://linkedin.com/in/biplav00"}
]'::jsonb
WHERE id = 1 AND links IS NULL;

ALTER TABLE about
  ALTER COLUMN links SET DEFAULT '[]',
  ALTER COLUMN links SET NOT NULL;

COMMIT;
