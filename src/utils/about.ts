import { sql } from '../lib/db';

export interface Role {
  company: string;
  title: string;
  dates: string;
  description: string;
}
export interface SkillGroup {
  category: string;
  items: string[];
}
export interface About {
  name: string;
  role: string;
  location: string;
  bio: string;
  experience: Role[];
  skills: SkillGroup[];
}
export interface Project {
  id: string;
  title: string;
  description: string;
  url: string | null;
  github: string | null;
  created_at: Date;
}

export async function getAbout(): Promise<About> {
  const [about] = await sql<About[]>`
    SELECT name, role, location, bio, experience, skills FROM about WHERE id = 1
  `;
  if (!about) throw new Error('Missing about row (id = 1): run the migrations');
  return about;
}

export async function getProjects(): Promise<Project[]> {
  return sql<
    Project[]
  >`SELECT id, title, description, url, github, created_at FROM projects ORDER BY created_at DESC`;
}

/** Blank-line-separated paragraphs. */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Non-empty lines: one line reads as a sentence, several become bullets. */
export const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
