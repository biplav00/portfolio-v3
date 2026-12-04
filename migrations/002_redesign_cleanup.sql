-- Redesign clean-up: drop what the new site no longer uses.
-- Destructive: dropping contacts deletes every stored contact-form message.
BEGIN;

DROP TABLE IF EXISTS contacts;

ALTER TABLE about
  DROP COLUMN IF EXISTS tagline,
  DROP COLUMN IF EXISTS quick_stats,
  DROP COLUMN IF EXISTS projects;

ALTER TABLE projects
  DROP COLUMN IF EXISTS tags,
  DROP COLUMN IF EXISTS featured;

-- posts.body now holds markdown; a published post needs a description, a draft may not have one yet.
ALTER TABLE posts ALTER COLUMN description SET DEFAULT '';
ALTER TABLE posts ALTER COLUMN body SET DEFAULT '';

COMMIT;
