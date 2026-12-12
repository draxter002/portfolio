import { z } from "zod";

// Contact form schema
export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Please provide a valid email address").max(100, "Email must be less than 100 characters"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000, "Message must be less than 2000 characters"),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

// Chat input schema
export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, "Message cannot be empty").max(500, "Message must be under 500 characters"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(10, "Chat history is limited to 10 messages")
    .optional()
    .default([]),
});

export type ChatRequestData = z.infer<typeof chatRequestSchema>;

// Admin Login Schema
export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Project validation schema
export const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  slug: z.string().trim().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  summary: z.string().trim().min(1, "Summary is required").max(300),
  description: z.string().trim().min(1, "Description is required"),
  bullets: z.array(z.string().trim()).default([]),
  tech_tags: z.array(z.string().trim()).min(1, "At least one technology tag is required"),
  live_url: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
  github_url: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
  images: z.array(z.string()).default([]),
  status: z.enum(["completed", "in_progress"]).default("completed"),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sort_order: z.number().int().default(0),
  ai_doc_name: z.string().trim().max(200).optional().or(z.literal("")),
  ai_doc_content: z.string().max(35000).optional().or(z.literal("")),
  ai_doc_updated_at: z.string().optional().or(z.literal("")),
});

export type ProjectFormData = z.infer<typeof projectSchema>;

// Profile validation schema
export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  headline: z.string().trim().min(1, "Headline is required").max(200),
  about: z.string().trim().min(10, "About section must be at least 10 characters"),
  photo_url: z.string().trim().optional().or(z.literal("")),
  email: z.string().trim().email("Valid email required"),
  social_links: z.object({
    github: z.string().trim().optional().or(z.literal("")),
    linkedin: z.string().trim().optional().or(z.literal("")),
    twitter: z.string().trim().optional().or(z.literal("")),
    email: z.string().trim().optional().or(z.literal("")),
  }),
  open_to_work: z.boolean().default(true),
  seo_title: z.string().trim().min(1).max(120),
  seo_description: z.string().trim().min(1).max(300),
  chatbot_notes: z.string().trim(),
  chatbot_enabled: z.boolean().default(true),
  resume_url: z.string().trim().default("/resume.pdf"),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

// Skill group and skill schemas
export const skillGroupSchema = z.object({
  name: z.string().trim().min(1, "Group name is required").max(80),
  sort_order: z.number().int().default(0),
});

export const skillSchema = z.object({
  group_id: z.string().uuid("Valid skill group required"),
  name: z.string().trim().min(1, "Skill name is required").max(60),
  sort_order: z.number().int().default(0),
});

// Experience schema
export const experienceSchema = z.object({
  role: z.string().trim().min(1, "Role is required").max(100),
  company: z.string().trim().min(1, "Company is required").max(100),
  start_date: z.string().trim().min(1, "Start date is required"),
  end_date: z.string().trim().min(1, "End date is required"),
  location: z.string().trim().optional().or(z.literal("")),
  bullets: z.array(z.string().trim()).default([]),
  sort_order: z.number().int().default(0),
});

// Education schema
export const educationSchema = z.object({
  institution: z.string().trim().min(1, "Institution is required").max(150),
  degree: z.string().trim().min(1, "Degree is required").max(150),
  start_year: z.string().trim().min(1, "Start year is required"),
  end_year: z.string().trim().min(1, "End year is required"),
  coursework: z.array(z.string().trim()).default([]),
  sort_order: z.number().int().default(0),
});

// Achievement schema
export const achievementSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  type: z.enum(["achievement", "certification"]).default("achievement"),
  issuer: z.string().trim().optional().or(z.literal("")),
  date: z.string().trim().optional().or(z.literal("")),
  url: z.string().trim().url().optional().or(z.literal("")),
  sort_order: z.number().int().default(0),
});
