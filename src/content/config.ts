import { z, defineCollection } from 'astro:content'

const baseItemSchema = z.object({
  name: z.string(),
  since: z.number(),
  end: z.number().optional(),
  active: z.boolean().default(true),
})

// Infer types from Zod schemas
export type BaseSkillItem = z.infer<typeof baseItemSchema>
export type SkillItem = BaseSkillItem & {
  children?: BaseSkillItem[]
  active: boolean
}

const itemWithChildrenSchema = baseItemSchema.extend({
  children: z.array(baseItemSchema).optional()
})

const skills = defineCollection({
  type: 'data',
  schema: z.object({
    categories: z.array(z.object({
      name: z.string(),
      items: z.array(itemWithChildrenSchema.extend({
        active: z.boolean().default(true)
      }))
    }))
  })
})

export type SkillCategory = {
  name: string
  items: SkillItem[]
}

export type Skills = {
  categories: SkillCategory[]
}

const experience = defineCollection({
  type: 'data',
  schema: z.object({
    jobs: z.array(z.object({
      company: z.string(),
      location: z.string().optional(),
      logoUrl: z.string().optional(),
      logoAdaptive: z.boolean().optional(),
      role: z.string(),
      active: z.boolean().default(true),
      startDate: z.string(),
      endDate: z.string().optional(),
      description: z.string().optional(),
      highlights: z.array(z.string()).optional(),
      skills: z.array(z.string()).optional(),
    }))
  })
})

const education = defineCollection({
  type: 'data',
  schema: z.object({
    qualifications: z.array(z.object({
      institution: z.string(),
      location: z.string().optional(),
      logoUrl: z.string().optional(),
      logoAdaptive: z.boolean().optional(),
      degree: z.string(),
      active: z.boolean().default(true),
      year: z.string(),
      synopsis: z.string().optional(),
    }))
  })
})

const caseStudies = defineCollection({
  type: 'data',
  schema: z.object({
    caseStudies: z.array(z.object({
      slug: z.string().regex(
        /^[a-z0-9]+(-[a-z0-9]+)*$/,
        'Use lowercase letters, numbers and single hyphens only'
      ),
      title: z.string(),
      summary: z.string(),
      context: z.string(),
      approach: z.array(z.string()),
      decisions: z.array(z.string()).default([]),
      outcome: z.string().optional(),
      technologies: z.array(z.string()).default([]),
      featured: z.boolean().default(false),
      active: z.boolean().default(true),
    })).superRefine((studies, context) => {
      const seen = new Set<string>()

      studies.forEach((study, index) => {
        if (seen.has(study.slug)) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Duplicate slug "${study.slug}"`,
            path: [index, 'slug'],
          })
        }
        seen.add(study.slug)
      })
    })
  })
})

const clients = defineCollection({
  type: 'data',
  schema: z.object({
    clients: z.array(z.object({
      name: z.string(),
      logoUrl: z.string().optional(),
      logoAdjust: z.boolean().optional(),
      active: z.boolean().default(true),
    }))
  })
})

const careerHighlights = defineCollection({
  type: 'data',
  schema: z.object({
    'career-highlights': z.array(z.object({
      highlight: z.string(),
      active: z.boolean().default(true),
    }))
  })
})

const personal = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    title: z.string(),
    email: z.string().email(),
    location: z.string(),
    description: z.string(),
    showThemeToggle: z.boolean().optional(),
    socials: z.array(z.object({
      platform: z.string(),
      icon: z.string().url(),
      url: z.string().url()
    }))
  })
})

export const collections = {
  skills,
  experience,
  education,
  'case-studies': caseStudies,
  clients,
  personal,
  'career-highlights': careerHighlights,
}
