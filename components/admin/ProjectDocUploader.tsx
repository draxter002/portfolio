"use client";

import React, { useState } from "react";
import { FileText, Upload, Trash2, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface ProjectDocUploaderProps {
  projectId: string | null;
  projectSlug?: string;
  docName?: string;
  docContent?: string;
  docUpdatedAt?: string;
  onDocChange: (next: { name: string; content: string; updatedAt: string }) => void;
}

export function ProjectDocUploader({
  projectId,
  projectSlug,
  docName = "",
  docContent = "",
  docUpdatedAt = "",
  onDocChange,
}: ProjectDocUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showEditor, setShowEditor] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");

    if (file.size > 5 * 1024 * 1024) {
      setError("Document exceeds the 5 MB maximum allowed size.");
      input.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("projectId", projectId || "__parse_only__");
      if (projectSlug) {
        formData.append("slug", projectSlug);
      }

      const res = await fetch("/api/admin/project-doc", {
        method: "POST",
        body: formData,
      });

      const json = (await res.json()) as {
        success: boolean;
        doc?: { name: string; content: string; updatedAt: string; truncated?: boolean };
        error?: string;
      };

      if (!res.ok || !json.success || !json.doc) {
        setError(json.error || "Failed to process project document.");
        return;
      }

      onDocChange({
        name: json.doc.name,
        content: json.doc.content,
        updatedAt: json.doc.updatedAt,
      });

      setSuccess(
        projectId
          ? `AI context synced from "${json.doc.name}" (${json.doc.content.length.toLocaleString()} chars)${json.doc.truncated ? " — truncated at 30,000 chars." : "."}`
          : `Parsed "${json.doc.name}". Click Save Project to attach it to this project.`
      );
    } catch {
      setError("Failed to upload document. Please try again.");
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  const handleRemoveDoc = async () => {
    setError("");
    setSuccess("");

    if (!projectId) {
      onDocChange({ name: "", content: "", updatedAt: "" });
      return;
    }

    setRemoving(true);
    try {
      const params = new URLSearchParams({ projectId });
      if (projectSlug) params.set("slug", projectSlug);

      const res = await fetch(`/api/admin/project-doc?${params.toString()}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        setError("Failed to remove document.");
        return;
      }

      onDocChange({ name: "", content: "", updatedAt: "" });
      setSuccess("AI context document removed.");
    } catch {
      setError("Failed to remove document.");
    } finally {
      setRemoving(false);
    }
  };

  const hasDoc = Boolean(docContent.trim());

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            AI Knowledge Document
          </span>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Feed full architecture/README notes (.md, .txt, .pdf, .docx) so the portfolio AI can answer in-depth questions.
          </p>
        </div>
      </div>

      {hasDoc ? (
        <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                {docName || "project-context.txt"}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {docContent.length.toLocaleString()} chars
                {docUpdatedAt ? ` · ${new Date(docUpdatedAt).toLocaleDateString()}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium transition-colors inline-flex items-center gap-1">
              {uploading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Upload className="w-3 h-3" />
              )}
              <span>{uploading ? "Updating..." : "Replace"}</span>
              <input
                type="file"
                accept=".md,.markdown,.txt,.pdf,.docx,.json,.csv,.yaml,.yml,.rst"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={handleRemoveDoc}
              disabled={removing}
              className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors"
              aria-label="Remove AI document"
              title="Remove AI document"
            >
              {removing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      ) : (
        <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-white/60 dark:bg-slate-800/30 transition-colors">
          {uploading ? (
            <Loader2 className="w-5 h-5 animate-spin text-blue-600 mb-1.5" />
          ) : (
            <Upload className="w-5 h-5 text-blue-600 mb-1.5" />
          )}
          <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
            {uploading ? "Extracting document text..." : "Upload Project Document for AI"}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5">
            .md, .txt, .pdf, .docx, .json, .yaml (Max 5 MB)
          </span>
          <input
            type="file"
            accept=".md,.markdown,.txt,.pdf,.docx,.json,.csv,.yaml,.yml,.rst"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}

      {/* Toggle raw/pasted text editor */}
      <div>
        <button
          type="button"
          onClick={() => setShowEditor(!showEditor)}
          className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          {showEditor ? "Hide document text" : hasDoc ? "View / edit extracted text" : "Or paste context text directly"}
        </button>

        {showEditor && (
          <textarea
            rows={6}
            value={docContent}
            onChange={(e) =>
              onDocChange({
                name: docName || "manual-notes.txt",
                content: e.target.value,
                updatedAt: new Date().toISOString(),
              })
            }
            placeholder="Paste architecture notes, API flows, database schema, tradeoffs, benchmarks, FAQs..."
            className="mt-2 w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono leading-relaxed"
          />
        )}
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
}
