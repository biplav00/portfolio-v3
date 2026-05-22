import { defineCollection, z } from 'astro:content';

const posts = defineCollection({
  type: 'content',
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
  type: 'data',
  schema: z.object({
    name: z.string(),
    role: z.string(),
    location: z.string(),
    timezone: z.string(),
    availability: z.string(),
    email: z.string(),
    resume: z.string(),
    bio: z.string(),
    quickStats: z.array(z.object({ value: z.string(), label: z.string() })),
    skills: z.array(z.object({ category: z.string(), items: z.array(z.string()) })),
    experience: z.array(
      z.object({
        title: z.string(),
        company: z.string(),
        dates: z.string(),
        description: z.string(),
      })
    ),
    socials: z.array(z.object({ label: z.string(), href: z.string() })),
    seo: z.object({ description: z.string() }),
    schema: z.object({
      knowsAbout: z.array(z.string()),
      worksFor: z.string(),
      alumniOf: z.string(),
      addressLocality: z.string(),
      addressCountry: z.string(),
      sameAs: z.array(z.string()),
    }),
    sections: z.object({
      about: z.object({
        eyebrow: z.string(),
        heading: z.string(),
        lede: z.object({ text: z.string(), emphasis: z.string() }),
        body: z.array(z.string()),
      }),
      skills: z.object({ eyebrow: z.string(), heading: z.string(), lead: z.string() }),
      experience: z.object({ eyebrow: z.string(), heading: z.string() }),
      writing: z.object({ eyebrow: z.string(), heading: z.string(), lead: z.string() }),
      contact: z.object({
        eyebrow: z.string(),
        pre: z.string(),
        accent: z.string(),
        post: z.string(),
      }),
    }),
    placeholderPosts: z.array(
      z.object({ cat: z.string(), read: z.string(), title: z.string(), href: z.string() })
    ),
  }),
});

export const collections = { posts, about };
