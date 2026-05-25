import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).optional(),
    coverImage: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const about = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/about' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    location: z.string(),
    bio: z.string(),
    tagline: z.string().optional(),
    quickStats: z.array(z.string()),
    skills: z.array(
      z.object({
        category: z.string(),
        items: z.array(z.string()),
      })
    ),
    experience: z.array(
      z.object({
        title: z.string(),
        company: z.string(),
        dates: z.string(),
        description: z.string(),
      })
    ),
    projects: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          tags: z.array(z.string()),
          github: z.string().url().optional(),
        })
      )
      .default([]),
  }),
});

export const collections = { posts, about };
