export interface Profile {
  id: string;
  name: string;
  headline: string;
  about: string;
  photo_url?: string;
  email: string;
  social_links: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
    [key: string]: string | undefined;
  };
  open_to_work: boolean;
  seo_title: string;
  seo_description: string;
  chatbot_notes: string;
  chatbot_enabled: boolean;
  resume_url: string;
  updated_at?: string;
}

export type ProjectStatus = "completed" | "in_progress";

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  bullets: string[];
  tech_tags: string[];
  live_url?: string;
  github_url?: string;
  images: string[];
  status: ProjectStatus;
  featured: boolean;
  published: boolean;
  sort_order: number;
  ai_doc_name?: string;
  ai_doc_content?: string;
  ai_doc_updated_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  sort_order: number;
  skills?: Skill[];
  created_at?: string;
}

export interface Skill {
  id: string;
  group_id: string;
  name: string;
  sort_order: number;
  created_at?: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  start_date: string;
  end_date: string;
  location?: string;
  bullets: string[];
  sort_order: number;
  created_at?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  start_year: string;
  end_year: string;
  coursework: string[];
  sort_order: number;
  created_at?: string;
}

export interface Achievement {
  id: string;
  title: string;
  type: "achievement" | "certification";
  issuer?: string;
  date?: string;
  url?: string;
  sort_order: number;
  created_at?: string;
}

export interface ResumeRecord {
  id: string;
  file_path: string;
  uploaded_at: string;
  is_current: boolean;
}

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  skillGroups: (SkillGroup & { skills: Skill[] })[];
  experience: Experience[];
  education: Education[];
  achievements: Achievement[];
  currentResume?: ResumeRecord | null;
}
