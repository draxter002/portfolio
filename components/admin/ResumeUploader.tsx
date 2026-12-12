"use client";

import React, { useState } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, ExternalLink } from "lucide-react";

interface ResumeUploaderProps {
  currentResumeUrl?: string;
  onUploadSuccess: (url: string) => void;
}

export function ResumeUploader({
  currentResumeUrl = "/resume.pdf",
  onUploadSuccess,
}: ResumeUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");

    // 5 MB limit (client-side pre-check)
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume PDF exceeds the 5 MB maximum size limit.");
      return;
    }

    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setError("Only PDF files are supported for resumes.");
      return;
    }

    setUploading(true);

    try {
      // Upload via server-side API route (writes to public/resume.pdf)
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload-resume", {
        method: "POST",
        body: formData,
      });

      const json = await res.json() as { success: boolean; url?: string; error?: string };

      if (!res.ok || !json.success) {
        setError(json.error ?? "Failed to upload resume. Please try again.");
        return;
      }

      const publicUrl = json.url ?? "/resume.pdf";
      setSuccess("Resume updated successfully! The Download Resume button now serves the new file.");
      onUploadSuccess(publicUrl);
    } catch {
      setError("Failed to upload resume file. Please check your connection and try again.");
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Upload New Resume
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Upload a PDF version. The public &apos;Download Resume&apos; button automatically delivers the newest active version.
        </p>
      </div>

      {/* Current Resume Info */}
      <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase text-slate-400 block">
              Active Version
            </span>
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate block max-w-xs">
              {currentResumeUrl}
            </span>
          </div>
        </div>

        <a
          href={currentResumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 transition-colors"
        >
          <span>Preview</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Upload Zone */}
      <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer bg-slate-50/40 dark:bg-slate-800/20 transition-colors">
        {uploading ? (
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
        ) : (
          <Upload className="w-8 h-8 text-blue-600 mb-2" />
        )}
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {uploading ? "Uploading PDF..." : "Click to select new Resume PDF"}
        </span>
        <span className="text-xs text-slate-400 mt-1">PDF file format only (Max 5 MB)</span>
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileUpload}
          disabled={uploading}
          className="hidden"
        />
      </label>

      {error && (
        <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
}
