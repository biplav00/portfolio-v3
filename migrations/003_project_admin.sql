-- Project admin: an order of your choosing and a visible/hidden switch.
-- Existing projects are numbered newest first, so the home page looks the same until something is moved.
BEGIN;

ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS position INTEGER,
  ADD COLUMN IF NOT EXISTS visible BOOLEAN NOT NULL DEFAULT true;

UPDATE projects p SET position = n.rn
FROM (SELECT id, row_number() OVER (ORDER BY created_at DESC) AS rn FROM projects) n
WHERE p.id = n.id AND p.position IS NULL;

ALTER TABLE projects
  ALTER COLUMN position SET NOT NULL,
  ALTER COLUMN position SET DEFAULT 0;

COMMIT;
