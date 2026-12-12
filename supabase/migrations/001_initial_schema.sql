-- 001_initial_schema.sql
-- Personal Portfolio Database Schema for Agnik Paul

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profile Table (Single row holding bio, social, SEO, and AI notes)
CREATE TABLE IF NOT EXISTS public.profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'Agnik Paul',
  headline TEXT NOT NULL DEFAULT 'BTech CSE student building full-stack web apps and ML-powered products',
  about TEXT NOT NULL DEFAULT 'BTech CSE student at Jaypee Institute of Information Technology (JIIT), Noida (2023-2027). Builds full-stack applications with Next.js/React and Supabase/MongoDB, with applied ML experience and active competitive programming background. Currently seeking software engineering roles and internships.',
  photo_url TEXT DEFAULT '',
  email TEXT NOT NULL DEFAULT 'paulagnik9@gmail.com',
  social_links JSONB NOT NULL DEFAULT '{
    "github": "https://github.com/draxter002",
    "linkedin": "https://linkedin.com/in/agnik-paul",
    "twitter": "https://x.com/PaulAgnik",
    "email": "paulagnik9@gmail.com"
  }'::jsonb,
  open_to_work BOOLEAN NOT NULL DEFAULT true,
  seo_title TEXT NOT NULL DEFAULT 'Agnik Paul | Software Engineer & BTech CSE Student',
  seo_description TEXT NOT NULL DEFAULT 'Portfolio of Agnik Paul, BTech CSE student at JIIT Noida (2023-2027) building full-stack web applications and ML-powered products.',
  chatbot_notes TEXT NOT NULL DEFAULT 'Career Goals: Seeking software engineering roles and internships. Open to full-stack, backend, ML-adjacent, and accessibility-focused engineering positions. Strong grasp of DSA, systems design fundamentals, and clean software architecture.',
  chatbot_enabled BOOLEAN NOT NULL DEFAULT true,
  resume_url TEXT NOT NULL DEFAULT '/resume.pdf',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  bullets TEXT[] NOT NULL DEFAULT '{}',
  tech_tags TEXT[] NOT NULL DEFAULT '{}',
  live_url TEXT,
  github_url TEXT,
  images TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'completed', -- 'completed' | 'in_progress'
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Skill Groups Table
CREATE TABLE IF NOT EXISTS public.skill_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Skills Table
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.skill_groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Experience Table
CREATE TABLE IF NOT EXISTS public.experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  location TEXT,
  bullets TEXT[] NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Education Table
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  start_year TEXT NOT NULL,
  end_year TEXT NOT NULL,
  coursework TEXT[] NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Achievements & Certifications Table
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'achievement', -- 'achievement' | 'certification'
  issuer TEXT,
  date TEXT,
  url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Resumes Table
CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_path TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_current BOOLEAN NOT NULL DEFAULT true
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_sort_order ON public.projects(sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_published ON public.projects(published);
CREATE INDEX IF NOT EXISTS idx_skill_groups_sort_order ON public.skill_groups(sort_order);
CREATE INDEX IF NOT EXISTS idx_skills_group_id ON public.skills(group_id);
CREATE INDEX IF NOT EXISTS idx_skills_sort_order ON public.skills(sort_order);
CREATE INDEX IF NOT EXISTS idx_experience_sort_order ON public.experience(sort_order);
CREATE INDEX IF NOT EXISTS idx_education_sort_order ON public.education(sort_order);
CREATE INDEX IF NOT EXISTS idx_achievements_sort_order ON public.achievements(sort_order);
