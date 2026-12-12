import { NextRequest, NextResponse } from "next/server";
import { writeFile, stat } from "fs/promises";
import { join } from "path";
import { revalidatePath, revalidateTag } from "next/cache";
import { verifyOwnerSession } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/localProjects";
import { invalidateKnowledgeCache } from "@/lib/knowledge";

const RESUME_PATH = join(process.cwd(), "public", "resume.pdf");

/**
 * GET /api/admin/upload-resume
 * Returns metadata for the active local public/resume.pdf file.
 */
export async function GET() {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please sign in to the admin panel." },
      { status: 401 }
    );
  }

  try {
    const fileStats = await stat(RESUME_PATH);
    return NextResponse.json({
      success: true,
      url: `/resume.pdf?v=${Math.floor(fileStats.mtimeMs)}`,
      size: fileStats.size,
      uploadedAt: fileStats.mtime.toISOString(),
    });
  } catch {
    return NextResponse.json({
      success: true,
      url: "/resume.pdf",
      size: 0,
      uploadedAt: null,
    });
  }
}

/**
 * POST /api/admin/upload-resume
 * Accepts a multipart/form-data body with a "file" field (PDF only, max 5 MB).
 * Requires an authenticated owner admin session.
 * Writes the uploaded PDF to public/resume.pdf, syncs to Supabase if configured,
 * and invalidates the portfolio data cache so the public site reflects it immediately.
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

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json(
      { success: false, error: "No file provided. Include a 'file' field in the form data." },
      { status: 400 }
    );
  }

  // Validate type (PDF MIME type or .pdf extension, plus %PDF header check)
  const fileName = "name" in file ? (file as File).name : "";
  const isPdfType =
    file.type === "application/pdf" || fileName.toLowerCase().endsWith(".pdf");

  if (!isPdfType) {
    return NextResponse.json(
      { success: false, error: "Only PDF files are supported for resumes." },
      { status: 400 }
    );
  }

  // Validate size (5 MB)
  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size === 0 || file.size > MAX_SIZE) {
    return NextResponse.json(
      {
        success: false,
        error:
          file.size === 0
            ? "Uploaded PDF file is empty."
            : "Resume PDF exceeds the 5 MB maximum size limit.",
      },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Verify PDF magic bytes (%PDF-)
  if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return NextResponse.json(
      { success: false, error: "Invalid PDF file signature." },
      { status: 400 }
    );
  }

  let publicUrl = `/resume.pdf?v=${Date.now()}`;
  let uploadedToSupabase = false;

  // 1. If Supabase is configured, upload to Supabase Storage & update DB first (works on serverless/Vercel)
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const storagePath = `resumes/resume-${Date.now()}.pdf`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("resume")
        .upload(storagePath, buffer, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (!uploadError && uploadData) {
        const {
          data: { publicUrl: fetchedUrl },
        } = supabase.storage.from("resume").getPublicUrl(uploadData.path);
        publicUrl = fetchedUrl;
        uploadedToSupabase = true;

        await supabase
          .from("resumes")
          .update({ is_current: false })
          .eq("is_current", true);

        await supabase.from("resumes").insert({
          file_path: publicUrl,
          is_current: true,
          uploaded_at: new Date().toISOString(),
        });

        await supabase
          .from("profile")
          .update({ resume_url: publicUrl })
          .neq("id", "00000000-0000-0000-0000-000000000000");
      }
    } catch (sbErr) {
      console.warn("Supabase resume sync skipped:", sbErr);
    }
  }

  // 2. Write to public/resume.pdf for local/self-hosted serving (non-fatal if read-only FS & Supabase succeeded)
  try {
    await writeFile(RESUME_PATH, buffer);
  } catch (err) {
    if (!uploadedToSupabase) {
      console.error("Resume write error:", err);
      return NextResponse.json(
        { success: false, error: "Failed to save the uploaded file on the server." },
        { status: 500 }
      );
    }
  }

  // 3. Revalidate server caches so the public portfolio delivers the updated URL immediately
  try {
    invalidateKnowledgeCache();
    revalidateTag("portfolio-data", "max");
    revalidatePath("/", "layout");
    revalidatePath("/");
  } catch (revErr) {
    console.warn("Cache revalidation warning:", revErr);
  }

  return NextResponse.json({ success: true, url: publicUrl });
}
