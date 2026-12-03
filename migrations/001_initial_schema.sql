CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  url TEXT,
  github TEXT,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  body TEXT NOT NULL,
  publish_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ,
  tags TEXT[] DEFAULT '{}',
  cover_image TEXT,
  draft BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS about (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  location TEXT NOT NULL,
  bio TEXT NOT NULL,
  tagline TEXT,
  quick_stats TEXT[] DEFAULT '{}',
  skills JSONB DEFAULT '[]',
  experience JSONB DEFAULT '[]',
  projects JSONB DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO about (id, name, role, location, bio, quick_stats, skills, experience)
VALUES (
  1,
  'Biplav Subedi',
  'QA Engineer',
  'Kathmandu, Nepal',
  'I build Playwright/TypeScript automation frameworks and wire them into CI/CD so regressions get caught at the pipeline, not in production. Currently QA Engineer at Yirifi.ai.',
  ARRAY['2+ Years', 'Playwright', 'CI/CD', 'Nepal'],
  '[{"category": "Programming", "items": ["Python", "TypeScript", "SQL"]}, {"category": "Automation", "items": ["Playwright", "Selenium"]}, {"category": "API & Performance", "items": ["Postman", "REST API", "JMeter"]}, {"category": "Tools & CI/CD", "items": ["GitHub Actions", "Git", "Jira", "Zoho"]}]'::jsonb,
  '[{"title": "QA Engineer", "company": "Yirifi.ai", "dates": "July 2025 – Present", "description": "Owning automation strategy, building Playwright/TypeScript frameworks, integrating CI/CD pipelines, and mentoring junior QA engineers."}, {"title": "Software QA Engineer", "company": "Karobar Pvt. Ltd.", "dates": "May 2024 – May 2025", "description": "Led automation for ERP systems using Selenium, designed test strategies, performed API and load testing with Postman and JMeter."}, {"title": "QA Intern", "company": "Encoders Inc.", "dates": "Oct 2023 – March 2024", "description": "Assisted in testing software applications, collaborating with the QA team on bug identification and test case development."}]'::jsonb
)
ON CONFLICT (id) DO NOTHING;
