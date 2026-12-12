// Portfolio data is PUBLIC. Use the cookie-free admin client so this function
// can be cached with "use cache" and prerendered in a static shell.
import { statSync } from "fs";
import { join } from "path";
import { createAdminClient } from "./supabase/server";
import { cacheTag, cacheLife } from "next/cache";
import {
  Profile,
  Project,
  Skill,
  SkillGroup,
  Experience,
  Education,
  Achievement,
  ResumeRecord,
  PortfolioData,
} from "./types";
import {
  initialProfile,
  initialSkillGroups,
  initialExperience,
  initialEducation,
  initialAchievements,
} from "./mockData";
import { isSupabaseConfigured, readLocalProjects } from "./localProjects";

// Compute cache-busted local resume path based on public/resume.pdf modification time
function getLocalResumePath(): string {
  try {
    const stats = statSync(join(process.cwd(), "public", "resume.pdf"));
    return `/resume.pdf?v=${Math.floor(stats.mtimeMs)}`;
  } catch {
    return "/resume.pdf";
  }
}

// Format fallback data to match TypeScript types
export function getFallbackData(): PortfolioData {
  const localResumePath = getLocalResumePath();
  return {
    profile: {
      ...initialProfile,
      resume_url: localResumePath,
      id: "fallback-profile",
      updated_at: new Date().toISOString(),
    },
    projects: readLocalProjects().filter((p) => p.published),
    skillGroups: initialSkillGroups.map((g, gIdx) => ({
      id: `fallback-group-${gIdx + 1}`,
      name: g.name,
      sort_order: g.sort_order,
      skills: g.skills.map((s, sIdx) => ({
        id: `fallback-skill-${gIdx + 1}-${sIdx + 1}`,
        group_id: `fallback-group-${gIdx + 1}`,
        name: s,
        sort_order: sIdx + 1,
      })),
    })),
    experience: initialExperience.map((e, idx) => ({
      ...e,
      id: `fallback-exp-${idx + 1}`,
    })),
    education: initialEducation.map((edu, idx) => ({
      ...edu,
      id: `fallback-edu-${idx + 1}`,
    })),
    achievements: initialAchievements.map((a, idx) => ({
      ...a,
      id: `fallback-ach-${idx + 1}`,
      type: a.type as "achievement" | "certification",
    })),
    currentResume: {
      id: "fallback-resume",
      file_path: localResumePath,
      uploaded_at: new Date().toISOString(),
      is_current: true,
    },
  };
}

// "use cache" allows Next.js (cacheComponents mode) to prerender a static shell
// and cache the result — no cookies() involved, no prerender blocking.
export async function getPortfolioData(): Promise<PortfolioData> {
  "use cache";
  cacheTag("portfolio-data");
  cacheLife("hours");  // revalidate at most once per hour; admin can force-revalidate instantly
  if (!isSupabaseConfigured()) {
    return getFallbackData();
  }
  try {
    // Use the cookie-free admin client — public portfolio data needs no session.
    const supabase = createAdminClient();

    // 1. Fetch Profile
    const { data: profileData, error: profileError } = await supabase
      .from("profile")
      .select("*")
      .limit(1)
      .maybeSingle();

    // 2. Fetch Projects (published only, ordered by sort_order)
    const { data: projectsData, error: projectsError } = await supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    // 3. Fetch Skill Groups and Skills
    const { data: skillGroupsData, error: groupsError } = await supabase
      .from("skill_groups")
      .select("*, skills(*)")
      .order("sort_order", { ascending: true });

    // 4. Fetch Experience
    const { data: expData, error: expError } = await supabase
      .from("experience")
      .select("*")
      .order("sort_order", { ascending: true });

    // 5. Fetch Education
    const { data: eduData, error: eduError } = await supabase
      .from("education")
      .select("*")
      .order("sort_order", { ascending: true });

    // 6. Fetch Achievements
    const { data: achData, error: achError } = await supabase
      .from("achievements")
      .select("*")
      .order("sort_order", { ascending: true });

    // 7. Fetch current resume
    const { data: resumeData } = await supabase
      .from("resumes")
      .select("*")
      .eq("is_current", true)
      .maybeSingle();

    if (profileError || projectsError || groupsError || expError || eduError || achError) {
      console.warn("Supabase query warning, using fallback data:", {
        profileError,
        projectsError,
      });
      return getFallbackData();
    }

    if (!profileData || !projectsData || projectsData.length === 0) {
      return getFallbackData();
    }

    const formattedSkillGroups = (skillGroupsData || []).map((group: { skills?: Skill[]; [key: string]: unknown }) => ({
      ...group,
      skills: (group.skills || []).sort((a: Skill, b: Skill) => a.sort_order - b.sort_order),
    }));

    return {
      profile: profileData as Profile,
      projects: projectsData as Project[],
      skillGroups: formattedSkillGroups as (SkillGroup & { skills: Skill[] })[],
      experience: (expData || []) as Experience[],
      education: (eduData || []) as Education[],
      achievements: (achData || []) as Achievement[],
      currentResume: resumeData as ResumeRecord | null,
    };
  } catch (error) {
    console.error("Failed to fetch portfolio data from Supabase:", error);
    return getFallbackData();
  }
}
