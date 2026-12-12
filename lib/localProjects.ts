import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { initialProjects } from "./mockData";
import { Project } from "./types";

const LOCAL_DATA_DIR = join(process.cwd(), ".portfolio-data");
const PROJECTS_FILE = join(LOCAL_DATA_DIR, "projects.json");
const PROJECT_DOCS_FILE = join(LOCAL_DATA_DIR, "project-docs.json");

export interface ProjectDocEntry {
  name: string;
  content: string;
  updatedAt: string;
  slug?: string;
}

/**
 * Returns true when a real (non-placeholder) Supabase URL and API keys are configured.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const hasRealUrl = Boolean(url && url.startsWith("http") && !url.includes("placeholder"));
  const hasRealAnon = Boolean(anonKey && !anonKey.includes("placeholder"));
  const hasRealService = Boolean(serviceKey && !serviceKey.includes("placeholder"));
  return hasRealUrl && (hasRealAnon || hasRealService);
}

/**
 * Converts initialProjects mock seed data into typed Project records.
 */
export function getDefaultProjects(): Project[] {
  const now = new Date().toISOString();
  return initialProjects.map((p, idx) => ({
    ...p,
    id: `fallback-proj-${idx + 1}`,
    status: p.status as "completed" | "in_progress",
    created_at: now,
    updated_at: now,
  }));
}

/**
 * Reads locally persisted projects from .portfolio-data/projects.json,
 * falling back to default seeded projects when no override file exists.
 */
export function readLocalProjects(): Project[] {
  try {
    if (existsSync(PROJECTS_FILE)) {
      const raw = readFileSync(PROJECTS_FILE, "utf-8");
      const parsed = JSON.parse(raw) as Project[];
      if (Array.isArray(parsed)) {
        return [...parsed].sort((a, b) => a.sort_order - b.sort_order);
      }
    }
  } catch (err) {
    console.warn("Failed to read local projects store, using defaults:", err);
  }
  return getDefaultProjects();
}

/**
 * Persists the projects array to .portfolio-data/projects.json.
 */
export function writeLocalProjects(projects: Project[]): void {
  try {
    if (!existsSync(LOCAL_DATA_DIR)) {
      mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    const sorted = [...projects].sort((a, b) => a.sort_order - b.sort_order);
    writeFileSync(PROJECTS_FILE, JSON.stringify(sorted, null, 2), "utf-8");
  } catch (err) {
    console.warn("Skipped local projects write (read-only or restricted FS):", err);
  }
}

/**
 * Replaces the primary cover image (images[0]) for a project in the local store.
 */
export function updateLocalProjectCover(projectId: string, coverUrl: string): Project | null {
  const projects = readLocalProjects();
  const idx = projects.findIndex((p) => p.id === projectId);
  if (idx === -1) return null;

  const existingImages = Array.isArray(projects[idx].images) ? projects[idx].images : [];
  const nextImages = [coverUrl, ...existingImages.slice(1)];

  const updated: Project = {
    ...projects[idx],
    images: nextImages,
    updated_at: new Date().toISOString(),
  };

  projects[idx] = updated;
  writeLocalProjects(projects);
  return updated;
}

/**
 * Reads the persisted per-project AI context documents map (.portfolio-data/project-docs.json).
 */
export function readProjectDocsMap(): Record<string, ProjectDocEntry> {
  try {
    if (existsSync(PROJECT_DOCS_FILE)) {
      const raw = readFileSync(PROJECT_DOCS_FILE, "utf-8");
      const parsed = JSON.parse(raw) as Record<string, ProjectDocEntry>;
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Failed to read project AI docs store:", err);
  }
  return {};
}

function writeProjectDocsMap(docsMap: Record<string, ProjectDocEntry>): void {
  try {
    if (!existsSync(LOCAL_DATA_DIR)) {
      mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    writeFileSync(PROJECT_DOCS_FILE, JSON.stringify(docsMap, null, 2), "utf-8");
  } catch (err) {
    console.warn("Skipped local project docs write (read-only or restricted FS):", err);
  }
}

/**
 * Finds the AI context doc entry for a given project by ID or slug.
 */
export function findProjectDoc(
  docsMap: Record<string, ProjectDocEntry>,
  project: Pick<Project, "id" | "slug" | "ai_doc_name" | "ai_doc_content" | "ai_doc_updated_at">
): ProjectDocEntry | null {
  if (docsMap[project.id]?.content) {
    return docsMap[project.id];
  }
  if (project.slug) {
    const bySlug = Object.values(docsMap).find((d) => d.slug === project.slug && d.content);
    if (bySlug) return bySlug;
  }
  if (project.ai_doc_content) {
    return {
      name: project.ai_doc_name || "project-context.txt",
      content: project.ai_doc_content,
      updatedAt: project.ai_doc_updated_at || "",
      slug: project.slug,
    };
  }
  return null;
}

/**
 * Stores, updates, or removes an AI context document for a project.
 */
export function setProjectDoc(
  projectId: string,
  slug: string | undefined,
  entry: ProjectDocEntry | null
): void {
  const docsMap = readProjectDocsMap();

  // Remove any stale slug-matched key if switching IDs
  if (slug) {
    for (const [key, val] of Object.entries(docsMap)) {
      if (val.slug === slug && key !== projectId) {
        delete docsMap[key];
      }
    }
  }

  if (entry && entry.content.trim()) {
    docsMap[projectId] = {
      name: entry.name,
      content: entry.content,
      updatedAt: entry.updatedAt,
      slug,
    };
  } else {
    delete docsMap[projectId];
  }

  writeProjectDocsMap(docsMap);

  // Also keep local projects.json in sync when running without Supabase
  if (!isSupabaseConfigured()) {
    const projects = readLocalProjects();
    const idx = projects.findIndex((p) => p.id === projectId || (slug && p.slug === slug));
    if (idx !== -1) {
      projects[idx] = {
        ...projects[idx],
        ai_doc_name: entry?.content.trim() ? entry.name : undefined,
        ai_doc_content: entry?.content.trim() ? entry.content : undefined,
        ai_doc_updated_at: entry?.content.trim() ? entry.updatedAt : undefined,
        updated_at: new Date().toISOString(),
      };
      writeLocalProjects(projects);
    }
  }
}

/**
 * Returns copies of projects enriched with stored AI context document fields.
 */
export function mergeProjectDocs(projects: Project[]): Project[] {
  const docsMap = readProjectDocsMap();
  return projects.map((proj) => {
    const doc = findProjectDoc(docsMap, proj);
    if (!doc) return proj;
    return {
      ...proj,
      ai_doc_name: doc.name,
      ai_doc_content: doc.content,
      ai_doc_updated_at: doc.updatedAt,
    };
  });
}
