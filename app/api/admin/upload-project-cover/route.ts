import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { verifyOwnerSession } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, updateLocalProjectCover } from "@/lib/localProjects";
import { triggerRevalidation } from "@/lib/revalidate";
import { Project } from "@/lib/types";

const PROJECTS_PUBLIC_DIR = join(process.cwd(), "public", "projects");
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

const ALLOWED_EXTS = new Set(["png", "jpg", "jpeg", "webp", "gif", "svg"]);

function sanitizeSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)+/g, "")
      .slice(0, 48) || "project"
  );
}

/**
 * POST /api/admin/upload-project-cover
 * Accepts multipart/form-data with:
 * - file: Image file (PNG, JPG, WebP, GIF, SVG; max 5 MB)
 * - projectId (optional): Project ID to immediately attach the uploaded cover to
 * - slug (optional): Slug/label used in the saved filename
 */
export async function POST(request: NextRequest) {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please sign in to the admin panel." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request — expected multipart/form-data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const projectIdRaw = formData.get("projectId");
  const slugRaw = formData.get("slug");
  const projectId = typeof projectIdRaw === "string" && projectIdRaw.trim() ? projectIdRaw.trim() : null;
  const slugPart = sanitizeSlug(typeof slugRaw === "string" && slugRaw.trim() ? slugRaw : projectId || "project");

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json(
      { success: false, error: "No image file provided." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      {
        success: false,
        error:
          file.size === 0
            ? "Uploaded image file is empty."
            : "Image file exceeds the 5 MB maximum size limit.",
      },
      { status: 400 }
    );
  }

  const originalName = "name" in file ? (file as File).name : "";
  const rawExt = originalName.includes(".") ? originalName.split(".").pop()?.toLowerCase() || "" : "";
  const ext = MIME_TO_EXT[file.type] || (ALLOWED_EXTS.has(rawExt) ? rawExt : "");

  if (!ext || (!file.type.startsWith("image/") && !ALLOWED_EXTS.has(rawExt))) {
    return NextResponse.json(
      { success: false, error: "Only PNG, JPG, WebP, GIF, or SVG images are supported." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = `cover-${slugPart}-${Date.now()}.${ext}`;
  const destPath = join(PROJECTS_PUBLIC_DIR, fileName);

  let coverUrl = `/projects/${fileName}`;
  let uploadedToSupabase = false;
  let updatedProject: Project | null = null;

  // 1. Upload to Supabase Storage first when configured (required on read-only serverless FS like Vercel)
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const storagePath = `projects/${fileName}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("images")
        .upload(storagePath, buffer, {
          contentType: file.type || `image/${ext === "jpg" ? "jpeg" : ext}`,
          cacheControl: "3600",
          upsert: false,
        });

      if (!uploadError && uploadData) {
        const {
          data: { publicUrl },
        } = supabase.storage.from("images").getPublicUrl(uploadData.path);
        coverUrl = publicUrl;
        uploadedToSupabase = true;
      }

      if (projectId) {
        const { data: existing } = await supabase
          .from("projects")
          .select("images")
          .eq("id", projectId)
          .maybeSingle();

        const existingImages = Array.isArray(existing?.images) ? (existing.images as string[]) : [];
        const nextImages = [coverUrl, ...existingImages.slice(1)];

        const { data: updatedRow } = await supabase
          .from("projects")
          .update({ images: nextImages, updated_at: new Date().toISOString() })
          .eq("id", projectId)
          .select()
          .maybeSingle();

        if (updatedRow) {
          updatedProject = updatedRow as Project;
        }
      }
    } catch (sbErr) {
      console.warn("Supabase project cover sync skipped:", sbErr);
    }
  }

  // 2. Write to public/projects/ for local serving (non-fatal if read-only FS & Supabase succeeded)
  try {
    await mkdir(PROJECTS_PUBLIC_DIR, { recursive: true });
    await writeFile(destPath, buffer);
  } catch (err) {
    if (!uploadedToSupabase) {
      console.error("Project cover write error:", err);
      return NextResponse.json(
        { success: false, error: "Failed to save cover image on the server." },
        { status: 500 }
      );
    }
  }

  if (!updatedProject && projectId) {
    updatedProject = updateLocalProjectCover(projectId, coverUrl);
  }

  await triggerRevalidation();

  return NextResponse.json({
    success: true,
    url: coverUrl,
    project: updatedProject,
  });
}
