"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Save,
  X,
  ImagePlus,
  FileText,
  Loader2,
} from "lucide-react";
import { Project } from "@/lib/types";
import { projectSchema, ProjectFormData } from "@/lib/validators";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Toast } from "@/components/admin/Toast";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ProjectDocUploader } from "@/components/admin/ProjectDocUploader";
import { ProjectCardPreview } from "@/components/admin/ProjectCardPreview";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<ProjectFormData>({
    title: "",
    slug: "",
    summary: "",
    description: "",
    bullets: [],
    tech_tags: [],
    live_url: "",
    github_url: "",
    images: ["/projects/leetrevision.png"],
    status: "completed",
    featured: false,
    published: true,
    sort_order: 1,
    ai_doc_name: "",
    ai_doc_content: "",
    ai_doc_updated_at: "",
  });

  const [bulletsText, setBulletsText] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  // Dialog, upload & Toast states
  const [deleteCandidate, setDeleteCandidate] = useState<Project | null>(null);
  const [uploadingCoverId, setUploadingCoverId] = useState<string | null>(null);
  const [uploadingDocId, setUploadingDocId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/admin/projects");
      if (!res.ok) return;
      const json = (await res.json()) as { success: boolean; projects?: Project[] };
      if (json.success && Array.isArray(json.projects)) {
        setProjects(json.projects);
      }
    } catch {
      // ignore network error
    }
  };

  const handleStartCreate = () => {
    setEditingId(null);
    setFormData({
      title: "",
      slug: "",
      summary: "",
      description: "",
      bullets: [],
      tech_tags: ["Next.js", "TypeScript", "Tailwind CSS"],
      live_url: "",
      github_url: "",
      images: ["/projects/leetrevision.png"],
      status: "completed",
      featured: false,
      published: true,
      sort_order: projects.length + 1,
      ai_doc_name: "",
      ai_doc_content: "",
      ai_doc_updated_at: "",
    });
    setBulletsText("");
    setTagsText("Next.js, TypeScript, Tailwind CSS");
    setFormErrors({});
    setIsEditing(true);
  };

  const handleStartEdit = (proj: Project) => {
    setEditingId(proj.id);
    setFormData({
      title: proj.title,
      slug: proj.slug,
      summary: proj.summary,
      description: proj.description,
      bullets: proj.bullets || [],
      tech_tags: proj.tech_tags || [],
      live_url: proj.live_url || "",
      github_url: proj.github_url || "",
      images: proj.images && proj.images.length > 0 ? proj.images : ["/projects/leetrevision.png"],
      status: proj.status,
      featured: proj.featured,
      published: proj.published,
      sort_order: proj.sort_order,
      ai_doc_name: proj.ai_doc_name || "",
      ai_doc_content: proj.ai_doc_content || "",
      ai_doc_updated_at: proj.ai_doc_updated_at || "",
    });
    setBulletsText((proj.bullets || []).join("\n"));
    setTagsText((proj.tech_tags || []).join(", "));
    setFormErrors({});
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const parsedBullets = bulletsText
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    const parsedTags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payloadToValidate: ProjectFormData = {
      ...formData,
      bullets: parsedBullets,
      tech_tags: parsedTags,
    };

    const validation = projectSchema.safeParse(payloadToValidate);
    if (!validation.success) {
      setFormErrors(validation.error.flatten().fieldErrors);
      return;
    }

    try {
      const validData = validation.data;

      if (editingId) {
        const res = await fetch("/api/admin/projects", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingId, data: validData }),
        });
        const json = (await res.json()) as { success: boolean; project?: Project; error?: string };
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to update project.");
        }

        setProjects((prev) =>
          prev.map((p) => (p.id === editingId ? json.project || { ...p, ...validData } : p))
        );
        setToastMessage({ message: "Project updated successfully!", type: "success" });
      } else {
        const res = await fetch("/api/admin/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(validData),
        });
        const json = (await res.json()) as { success: boolean; project?: Project; error?: string };
        if (!res.ok || !json.success || !json.project) {
          throw new Error(json.error || "Failed to create project.");
        }

        setProjects((prev) => [...prev, json.project!]);
        setToastMessage({ message: "New project created successfully!", type: "success" });
      }

      setIsEditing(false);
    } catch (err) {
      console.error("Save project error:", err);
      setToastMessage({
        message: err instanceof Error ? err.message : "Failed to save project.",
        type: "error",
      });
    }
  };

  const handleRowCoverUpload = async (
    proj: Project,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setToastMessage({ message: "Cover image exceeds the 5 MB size limit.", type: "error" });
      input.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      setToastMessage({ message: "Please select a valid image file (PNG, JPG, WebP, GIF, SVG).", type: "error" });
      input.value = "";
      return;
    }

    setUploadingCoverId(proj.id);

    try {
      const payload = new FormData();
      payload.append("file", file);
      payload.append("projectId", proj.id);
      payload.append("slug", proj.slug || proj.title);

      const res = await fetch("/api/admin/upload-project-cover", {
        method: "POST",
        body: payload,
      });

      const json = (await res.json()) as {
        success: boolean;
        url?: string;
        project?: Project | null;
        error?: string;
      };

      if (!res.ok || !json.success || !json.url) {
        setToastMessage({
          message: json.error ?? "Failed to upload cover image.",
          type: "error",
        });
        return;
      }

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== proj.id) return p;
          if (json.project) return json.project;
          return { ...p, images: [json.url!, ...(p.images || []).slice(1)] };
        })
      );

      // Keep open edit form in sync if editing the same project
      if (isEditing && editingId === proj.id) {
        setFormData((prev) => ({
          ...prev,
          images: [json.url!, ...prev.images.slice(1)],
        }));
      }

      setToastMessage({
        message: `Cover page updated for "${proj.title}"!`,
        type: "success",
      });
    } catch {
      setToastMessage({ message: "Failed to upload cover image.", type: "error" });
    } finally {
      input.value = "";
      setUploadingCoverId(null);
    }
  };

  const handleRowDocUpload = async (
    proj: Project,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setToastMessage({ message: "Document exceeds the 5 MB size limit.", type: "error" });
      input.value = "";
      return;
    }

    setUploadingDocId(proj.id);

    try {
      const payload = new FormData();
      payload.append("file", file);
      payload.append("projectId", proj.id);
      payload.append("slug", proj.slug || proj.title);

      const res = await fetch("/api/admin/project-doc", {
        method: "POST",
        body: payload,
      });

      const json = (await res.json()) as {
        success: boolean;
        doc?: { name: string; content: string; updatedAt: string };
        error?: string;
      };

      if (!res.ok || !json.success || !json.doc) {
        setToastMessage({
          message: json.error ?? "Failed to upload project document.",
          type: "error",
        });
        return;
      }

      setProjects((prev) =>
        prev.map((p) =>
          p.id === proj.id
            ? {
                ...p,
                ai_doc_name: json.doc!.name,
                ai_doc_content: json.doc!.content,
                ai_doc_updated_at: json.doc!.updatedAt,
              }
            : p
        )
      );

      if (isEditing && editingId === proj.id) {
        setFormData((prev) => ({
          ...prev,
          ai_doc_name: json.doc!.name,
          ai_doc_content: json.doc!.content,
          ai_doc_updated_at: json.doc!.updatedAt,
        }));
      }

      setToastMessage({
        message: `AI context document updated for "${proj.title}"!`,
        type: "success",
      });
    } catch {
      setToastMessage({ message: "Failed to upload project document.", type: "error" });
    } finally {
      input.value = "";
      setUploadingDocId(null);
    }
  };

  const handleTogglePublished = async (proj: Project) => {
    const updatedPublished = !proj.published;
    setProjects((prev) =>
      prev.map((p) => (p.id === proj.id ? { ...p, published: updatedPublished } : p))
    );

    try {
      await fetch("/api/admin/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: proj.id, data: { published: updatedPublished } }),
      });
    } catch {
      // optimistic update retained
    }
  };

  const handleToggleFeatured = async (proj: Project) => {
    const updatedFeatured = !proj.featured;
    setProjects((prev) =>
      prev.map((p) => (p.id === proj.id ? { ...p, featured: updatedFeatured } : p))
    );

    try {
      await fetch("/api/admin/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: proj.id, data: { featured: updatedFeatured } }),
      });
    } catch {
      // optimistic update retained
    }
  };

  const handleReorder = async (newOrder: Project[]) => {
    const updatedWithSort = newOrder.map((proj, idx) => ({
      ...proj,
      sort_order: idx + 1,
    }));
    setProjects(updatedWithSort);

    try {
      const res = await fetch("/api/admin/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reorder: updatedWithSort.map((p) => ({ id: p.id, sort_order: p.sort_order })),
        }),
      });
      if (res.ok) {
        setToastMessage({ message: "Project display order updated!", type: "success" });
      }
    } catch {
      // optimistic order preserved
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;

    try {
      const res = await fetch(
        `/api/admin/projects?id=${encodeURIComponent(deleteCandidate.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Delete failed");
      setProjects((prev) => prev.filter((p) => p.id !== deleteCandidate.id));
      setToastMessage({ message: "Project deleted successfully.", type: "success" });
    } catch {
      setToastMessage({ message: "Failed to delete project.", type: "error" });
    } finally {
      setDeleteCandidate(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Projects Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Reorder cards with drag-and-drop or keyboard arrows. Live preview updates instantly.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Project</span>
          </button>
        )}
      </div>

      {/* Editor Form Modal / View */}
      {isEditing && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {editingId ? "Edit Project" : "Create New Project"}
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Fields */}
            <form onSubmit={handleSave} className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => {
                      const newTitle = e.target.value;
                      const autoSlug = newTitle
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)+/g, "");
                      setFormData({
                        ...formData,
                        title: newTitle,
                        slug: formData.slug || autoSlug,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                  {formErrors.title && (
                    <p className="text-xs text-red-500 mt-1">{formErrors.title[0]}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs"
                  />
                  {formErrors.slug && (
                    <p className="text-xs text-red-500 mt-1">{formErrors.slug[0]}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Summary (One-line description) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Spaced-repetition tracker for competitive programmers..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
                {formErrors.summary && (
                  <p className="text-xs text-red-500 mt-1">{formErrors.summary[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Full Description (Shown in modal) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Impact Bullets (One per line)
                </label>
                <textarea
                  rows={4}
                  value={bulletsText}
                  onChange={(e) => {
                    setBulletsText(e.target.value);
                    setFormData({
                      ...formData,
                      bullets: e.target.value.split("\n").filter(Boolean),
                    });
                  }}
                  placeholder="3-table Postgres schema secured with RLS..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Tech Tags (Comma separated) *
                </label>
                <input
                  type="text"
                  required
                  value={tagsText}
                  onChange={(e) => {
                    setTagsText(e.target.value);
                    setFormData({
                      ...formData,
                      tech_tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    });
                  }}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
                {formErrors.tech_tags && (
                  <p className="text-xs text-red-500 mt-1">{formErrors.tech_tags[0]}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Live URL (optional)
                  </label>
                  <input
                    type="url"
                    value={formData.live_url}
                    onChange={(e) => setFormData({ ...formData, live_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    GitHub URL (optional)
                  </label>
                  <input
                    type="url"
                    value={formData.github_url}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="font-medium">Published on site</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="font-medium">Featured badge</span>
                </label>

                <label className="flex items-center gap-2 text-sm">
                  <span className="font-medium">Status:</span>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as "completed" | "in_progress" })
                    }
                    className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium"
                  >
                    <option value="completed">Completed</option>
                    <option value="in_progress">In Progress</option>
                  </select>
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Project</span>
                </button>
              </div>
            </form>

            {/* Right: Image Uploader & Live Card Preview */}
            <div className="lg:col-span-5 space-y-6">
              <ImageUploader
                currentImageUrl={formData.images[0]}
                onImageChange={(url) =>
                  setFormData((prev) => ({
                    ...prev,
                    images: url ? [url, ...prev.images.slice(1)] : prev.images.slice(1),
                  }))
                }
                label="Project Cover Page"
                projectSlug={formData.slug || formData.title}
              />

              <ProjectDocUploader
                projectId={editingId}
                projectSlug={formData.slug || formData.title}
                docName={formData.ai_doc_name}
                docContent={formData.ai_doc_content}
                docUpdatedAt={formData.ai_doc_updated_at}
                onDocChange={(next) => {
                  setFormData((prev) => ({
                    ...prev,
                    ai_doc_name: next.name,
                    ai_doc_content: next.content,
                    ai_doc_updated_at: next.updatedAt,
                  }));
                  if (editingId) {
                    setProjects((prev) =>
                      prev.map((p) =>
                        p.id === editingId
                          ? {
                              ...p,
                              ai_doc_name: next.name || undefined,
                              ai_doc_content: next.content || undefined,
                              ai_doc_updated_at: next.updatedAt || undefined,
                            }
                          : p
                      )
                    );
                  }
                }}
              />

              <ProjectCardPreview project={formData} />
            </div>
          </div>
        </div>
      )}

      {/* Projects Sortable List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
          All Projects ({projects.length})
        </h2>

        {projects.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No projects found.</p>
        ) : (
          <SortableList
            items={projects}
            onReorder={handleReorder}
            renderItem={(proj) => (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-9 rounded-md overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                    <Image
                      src={proj.images?.[0] || "/projects/leetrevision.png"}
                      alt={`${proj.title} cover`}
                      fill
                      sizes="56px"
                      unoptimized={(proj.images?.[0] || "").startsWith("http")}
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {proj.title}
                      </h3>
                      {proj.status === "in_progress" && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          In Progress
                        </span>
                      )}
                      {proj.featured && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                          Featured
                        </span>
                      )}
                      {proj.ai_doc_content && (
                        <span
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 truncate max-w-[140px]"
                          title={`AI Document: ${proj.ai_doc_name || "Attached"}`}
                        >
                          AI Doc: {proj.ai_doc_name || "Attached"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1 max-w-md mt-0.5">
                      {proj.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                  {/* Direct Feed / Update AI Context Document for this project */}
                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      proj.ai_doc_content
                        ? "border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                        : "border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                    } ${uploadingDocId === proj.id ? "opacity-60 pointer-events-none" : ""}`}
                    title={
                      proj.ai_doc_content
                        ? `Replace AI context document (${proj.ai_doc_name})`
                        : `Feed AI context document for ${proj.title}`
                    }
                  >
                    {uploadingDocId === proj.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {uploadingDocId === proj.id
                        ? "Syncing..."
                        : proj.ai_doc_content
                        ? "Update AI Doc"
                        : "Feed AI Doc"}
                    </span>
                    <input
                      type="file"
                      accept=".md,.markdown,.txt,.pdf,.docx,.json,.csv,.yaml,.yml,.rst"
                      onChange={(e) => handleRowDocUpload(proj, e)}
                      disabled={uploadingDocId === proj.id}
                      className="hidden"
                      aria-label={`Upload AI context document for ${proj.title}`}
                    />
                  </label>

                  {/* Direct Upload Cover Page for this project */}
                  <label
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-medium transition-colors cursor-pointer ${
                      uploadingCoverId === proj.id ? "opacity-60 pointer-events-none" : ""
                    }`}
                    title={`Upload cover page for ${proj.title}`}
                  >
                    {uploadingCoverId === proj.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {uploadingCoverId === proj.id ? "Uploading..." : "Upload Cover"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleRowCoverUpload(proj, e)}
                      disabled={uploadingCoverId === proj.id}
                      className="hidden"
                      aria-label={`Upload cover page for ${proj.title}`}
                    />
                  </label>

                  {/* Published Toggle */}
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(proj)}
                    className={`p-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      proj.published
                        ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-100 dark:bg-slate-800 text-slate-500"
                    }`}
                    title={proj.published ? "Published (click to hide)" : "Draft (click to publish)"}
                  >
                    {proj.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>

                  {/* Featured Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(proj)}
                    className={`p-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      proj.featured
                        ? "border-amber-300 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300"
                        : "border-slate-200 bg-slate-100 dark:bg-slate-800 text-slate-400"
                    }`}
                    title={proj.featured ? "Featured on Hero/Cards" : "Set as Featured"}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => handleStartEdit(proj)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-blue-600 transition-colors"
                    aria-label={`Edit ${proj.title}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => setDeleteCandidate(proj)}
                    className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/30 text-red-600 hover:bg-red-100 transition-colors"
                    aria-label={`Delete ${proj.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          />
        )}
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        title="Delete Project"
        message={`Are you sure you want to permanently delete "${deleteCandidate?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteCandidate(null)}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <Toast
          message={toastMessage.message}
          type={toastMessage.type}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
