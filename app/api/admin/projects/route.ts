import { NextRequest, NextResponse } from "next/server";
import { verifyOwnerSession } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import {
  isSupabaseConfigured,
  mergeProjectDocs,
  readLocalProjects,
  setProjectDoc,
  writeLocalProjects,
} from "@/lib/localProjects";
import { projectSchema } from "@/lib/validators";
import { triggerRevalidation } from "@/lib/revalidate";
import { Project } from "@/lib/types";

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Unauthorized. Please sign in to the admin panel." },
    { status: 401 }
  );
}

/**
 * GET /api/admin/projects
 * Lists all projects (including unpublished drafts) for the admin panel.
 */
export async function GET() {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) return unauthorizedResponse();

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return NextResponse.json({ success: true, projects: mergeProjectDocs(data as Project[]) });
      }
    } catch (err) {
      console.warn("Supabase projects fetch failed, falling back to local store:", err);
    }
  }

  return NextResponse.json({ success: true, projects: mergeProjectDocs(readLocalProjects()) });
}

/**
 * POST /api/admin/projects
 * Creates a new project.
 */
export async function POST(request: NextRequest) {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { ai_doc_name, ai_doc_content, ai_doc_updated_at, ...coreData } = parsed.data;
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("projects")
        .insert(coreData)
        .select()
        .single();

      if (!error && data) {
        const created = data as Project;
        if (ai_doc_content?.trim()) {
          setProjectDoc(created.id, created.slug, {
            name: ai_doc_name || "project-context.txt",
            content: ai_doc_content.trim(),
            updatedAt: ai_doc_updated_at || now,
            slug: created.slug,
          });
        }
        await triggerRevalidation();
        return NextResponse.json({ success: true, project: mergeProjectDocs([created])[0] });
      }
    } catch (err) {
      console.warn("Supabase project create failed, falling back to local store:", err);
    }
  }

  const projects = readLocalProjects();
  const newId = `proj-${Date.now()}`;
  const newProject: Project = {
    ...coreData,
    id: newId,
    ai_doc_name: ai_doc_content?.trim() ? ai_doc_name || "project-context.txt" : undefined,
    ai_doc_content: ai_doc_content?.trim() || undefined,
    ai_doc_updated_at: ai_doc_content?.trim() ? ai_doc_updated_at || now : undefined,
    created_at: now,
    updated_at: now,
  };
  writeLocalProjects([...projects, newProject]);
  if (ai_doc_content?.trim()) {
    setProjectDoc(newId, newProject.slug, {
      name: newProject.ai_doc_name!,
      content: ai_doc_content.trim(),
      updatedAt: newProject.ai_doc_updated_at!,
      slug: newProject.slug,
    });
  }
  await triggerRevalidation();

  return NextResponse.json({ success: true, project: newProject });
}

/**
 * PATCH /api/admin/projects
 * Supports full/partial project updates ({ id, data }) or bulk reordering ({ reorder: [...] }).
 */
export async function PATCH(request: NextRequest) {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) return unauthorizedResponse();

  let body: {
    id?: string;
    data?: Record<string, unknown>;
    reorder?: { id: string; sort_order: number }[];
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 400 });
  }

  // Handle bulk sort reordering
  if (Array.isArray(body.reorder)) {
    const orderMap = new Map(body.reorder.map((item) => [item.id, item.sort_order]));

    if (isSupabaseConfigured()) {
      try {
        const supabase = createAdminClient();
        let allOk = true;
        for (const item of body.reorder) {
          const { error } = await supabase
            .from("projects")
            .update({ sort_order: item.sort_order })
            .eq("id", item.id);
          if (error) {
            allOk = false;
            break;
          }
        }
        if (allOk) {
          await triggerRevalidation();
          return NextResponse.json({ success: true });
        }
      } catch (err) {
        console.warn("Supabase reorder failed, updating local store:", err);
      }
    }

    const updated = readLocalProjects().map((proj) =>
      orderMap.has(proj.id) ? { ...proj, sort_order: orderMap.get(proj.id)! } : proj
    );
    writeLocalProjects(updated);
    await triggerRevalidation();
    return NextResponse.json({ success: true, projects: readLocalProjects() });
  }

  // Handle single project update
  if (!body.id || !body.data) {
    return NextResponse.json(
      { success: false, error: "Missing 'id' or 'data' in PATCH body." },
      { status: 400 }
    );
  }

  // Validate against partial project schema
  const partialParsed = projectSchema.partial().safeParse(body.data);
  if (!partialParsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Validation failed.",
        fieldErrors: partialParsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { ai_doc_name, ai_doc_content, ai_doc_updated_at, ...coreFields } = partialParsed.data;
  const hasDocUpdate =
    ai_doc_content !== undefined || ai_doc_name !== undefined;
  const now = new Date().toISOString();
  const updatePayload = {
    ...coreFields,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("projects")
        .update(updatePayload)
        .eq("id", body.id)
        .select()
        .maybeSingle();

      if (!error && data) {
        const updated = data as Project;
        if (hasDocUpdate) {
          setProjectDoc(
            updated.id,
            updated.slug,
            ai_doc_content?.trim()
              ? {
                  name: ai_doc_name || "project-context.txt",
                  content: ai_doc_content.trim(),
                  updatedAt: ai_doc_updated_at || now,
                  slug: updated.slug,
                }
              : null
          );
        }
        await triggerRevalidation();
        return NextResponse.json({ success: true, project: mergeProjectDocs([updated])[0] });
      }
    } catch (err) {
      console.warn("Supabase project update failed, updating local store:", err);
    }
  }

  const projects = readLocalProjects();
  const idx = projects.findIndex((p) => p.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ success: false, error: "Project not found." }, { status: 404 });
  }

  const docFields = hasDocUpdate
    ? ai_doc_content?.trim()
      ? {
          ai_doc_name: ai_doc_name || projects[idx].ai_doc_name || "project-context.txt",
          ai_doc_content: ai_doc_content.trim(),
          ai_doc_updated_at: ai_doc_updated_at || now,
        }
      : {
          ai_doc_name: undefined,
          ai_doc_content: undefined,
          ai_doc_updated_at: undefined,
        }
    : {};

  const updatedProject: Project = {
    ...projects[idx],
    ...updatePayload,
    ...docFields,
  };
  projects[idx] = updatedProject;
  writeLocalProjects(projects);

  if (hasDocUpdate) {
    setProjectDoc(
      updatedProject.id,
      updatedProject.slug,
      updatedProject.ai_doc_content
        ? {
            name: updatedProject.ai_doc_name || "project-context.txt",
            content: updatedProject.ai_doc_content,
            updatedAt: updatedProject.ai_doc_updated_at || now,
            slug: updatedProject.slug,
          }
        : null
    );
  }

  await triggerRevalidation();

  return NextResponse.json({ success: true, project: updatedProject });
}

/**
 * DELETE /api/admin/projects?id=<projectId>
 * Deletes a project by ID.
 */
export async function DELETE(request: NextRequest) {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) return unauthorizedResponse();

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ success: false, error: "Missing project id." }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (!error) {
        setProjectDoc(id, undefined, null);
        await triggerRevalidation();
        return NextResponse.json({ success: true });
      }
    } catch (err) {
      console.warn("Supabase project delete failed, updating local store:", err);
    }
  }

  const allProjects = readLocalProjects();
  const target = allProjects.find((p) => p.id === id);
  const projects = allProjects.filter((p) => p.id !== id);
  writeLocalProjects(projects);
  setProjectDoc(id, target?.slug, null);
  await triggerRevalidation();

  return NextResponse.json({ success: true });
}
