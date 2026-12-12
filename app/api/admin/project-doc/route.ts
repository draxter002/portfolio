import { NextRequest, NextResponse } from "next/server";
import { verifyOwnerSession } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import {
  extractProjectDocumentText,
  MAX_DOC_FILE_SIZE,
  MAX_EXTRACTED_CHARS,
} from "@/lib/docParser";
import { isSupabaseConfigured, setProjectDoc } from "@/lib/localProjects";
import { triggerRevalidation } from "@/lib/revalidate";

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Unauthorized. Please sign in to the admin panel." },
    { status: 401 }
  );
}

async function syncDocToSupabase(
  projectId: string,
  name: string | null,
  content: string | null,
  updatedAt: string | null
) {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = createAdminClient();
    await supabase
      .from("projects")
      .update({
        ai_doc_name: name,
        ai_doc_content: content,
        ai_doc_updated_at: updatedAt,
        updated_at: new Date().toISOString(),
      })
      .eq("id", projectId);
  } catch {
    // Columns may not exist in older Supabase schemas; project-docs store remains source of truth
  }
}

/**
 * POST /api/admin/project-doc
 * Attaches or replaces the AI context document for a project.
 * Accepts multipart/form-data (file + projectId + slug) or JSON ({ projectId, slug, name, content }).
 */
export async function POST(request: NextRequest) {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) return unauthorizedResponse();

  const contentType = request.headers.get("content-type") || "";
  const updatedAt = new Date().toISOString();

  if (contentType.includes("application/json")) {
    let body: { projectId?: string; slug?: string; name?: string; content?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 400 });
    }

    const projectId = body.projectId?.trim();
    if (!projectId) {
      return NextResponse.json({ success: false, error: "Missing projectId." }, { status: 400 });
    }

    const rawText = (body.content || "").trim();
    if (!rawText) {
      setProjectDoc(projectId, body.slug?.trim(), null);
      await syncDocToSupabase(projectId, null, null, null);
      await triggerRevalidation();
      return NextResponse.json({ success: true, doc: null });
    }

    const truncated = rawText.length > MAX_EXTRACTED_CHARS;
    const text = truncated ? rawText.slice(0, MAX_EXTRACTED_CHARS) : rawText;
    const name = (body.name || "project-notes.txt").trim();

    setProjectDoc(projectId, body.slug?.trim(), {
      name,
      content: text,
      updatedAt,
      slug: body.slug?.trim(),
    });
    await syncDocToSupabase(projectId, name, text, updatedAt);
    await triggerRevalidation();

    return NextResponse.json({
      success: true,
      doc: { name, content: text, updatedAt, truncated },
    });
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
  const projectId = typeof projectIdRaw === "string" ? projectIdRaw.trim() : "";
  const slug = typeof slugRaw === "string" && slugRaw.trim() ? slugRaw.trim() : undefined;

  if (!projectId) {
    return NextResponse.json({ success: false, error: "Missing projectId." }, { status: 400 });
  }

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ success: false, error: "No document file provided." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_DOC_FILE_SIZE) {
    return NextResponse.json(
      {
        success: false,
        error:
          file.size === 0
            ? "Uploaded document is empty."
            : "Document exceeds the 5 MB maximum size limit.",
      },
      { status: 400 }
    );
  }

  const fileName = "name" in file && (file as File).name ? (file as File).name : "project-doc.txt";
  const buffer = Buffer.from(await file.arrayBuffer());

  let parsed: { text: string; truncated: boolean };
  try {
    parsed = extractProjectDocumentText(buffer, fileName, file.type || "");
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to parse uploaded document.",
      },
      { status: 400 }
    );
  }

  if (projectId !== "__parse_only__") {
    setProjectDoc(projectId, slug, {
      name: fileName,
      content: parsed.text,
      updatedAt,
      slug,
    });
    await syncDocToSupabase(projectId, fileName, parsed.text, updatedAt);
    await triggerRevalidation();
  }

  return NextResponse.json({
    success: true,
    doc: {
      name: fileName,
      content: parsed.text,
      updatedAt,
      truncated: parsed.truncated,
    },
  });
}

/**
 * DELETE /api/admin/project-doc?projectId=...&slug=...
 * Removes the AI context document attached to a project.
 */
export async function DELETE(request: NextRequest) {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) return unauthorizedResponse();

  const projectId = request.nextUrl.searchParams.get("projectId")?.trim();
  const slug = request.nextUrl.searchParams.get("slug")?.trim() || undefined;

  if (!projectId) {
    return NextResponse.json({ success: false, error: "Missing projectId." }, { status: 400 });
  }

  setProjectDoc(projectId, slug, null);
  await syncDocToSupabase(projectId, null, null, null);
  await triggerRevalidation();

  return NextResponse.json({ success: true });
}
