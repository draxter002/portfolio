"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Upload, X, Loader2, CheckCircle2 } from "lucide-react";

interface ImageUploaderProps {
  currentImageUrl?: string;
  onImageChange: (url: string) => void;
  label?: string;
  projectSlug?: string;
}

export function ImageUploader({
  currentImageUrl,
  onImageChange,
  label = "Project Cover Image",
  projectSlug,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");

    // 5 MB limit
    if (file.size > 5 * 1024 * 1024) {
      setError("Image file exceeds the 5 MB maximum allowed size.");
      input.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WebP, GIF, SVG).");
      input.value = "";
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (projectSlug) {
        formData.append("slug", projectSlug);
      }

      const res = await fetch("/api/admin/upload-project-cover", {
        method: "POST",
        body: formData,
      });

      const json = (await res.json()) as {
        success: boolean;
        url?: string;
        error?: string;
      };

      if (!res.ok || !json.success || !json.url) {
        setError(json.error ?? "Failed to upload cover image.");
        return;
      }

      onImageChange(json.url);
      setSuccess("Cover image uploaded! Remember to click Save Project to apply changes.");
    } catch {
      setError("Failed to upload image. You can also paste an image URL directly below.");
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  const handleApplyUrl = () => {
    if (customUrl.trim()) {
      setError("");
      setSuccess("");
      onImageChange(customUrl.trim());
      setCustomUrl("");
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        {label} (Max 5 MB)
      </label>

      {/* Image Preview / Current Display */}
      {currentImageUrl ? (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 group">
          <Image
            src={currentImageUrl}
            alt="Cover image preview"
            fill
            unoptimized={currentImageUrl.startsWith("http")}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5">
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <span>Upload Cover</span>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
            <button
              type="button"
              onClick={() => onImageChange("")}
              className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
              aria-label="Remove cover image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 transition-colors">
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
          ) : (
            <Upload className="w-6 h-6 text-slate-400 mb-2" />
          )}
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {uploading ? "Uploading cover image..." : "Click to upload cover image"}
          </span>
          <span className="text-[11px] text-slate-400 mt-1">PNG, JPG, WebP, GIF, SVG up to 5 MB</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      )}

      {/* Always-visible upload trigger below preview so touch/keyboard users don't need hover */}
      {currentImageUrl && (
        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer transition-colors">
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
          ) : (
            <Upload className="w-3.5 h-3.5 text-blue-600" />
          )}
          <span>{uploading ? "Uploading..." : "Upload New Cover Page"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      )}

      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

      {success && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Alternative URL Input */}
      <div className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={customUrl}
          onChange={(e) => setCustomUrl(e.target.value)}
          placeholder="Or paste an image URL (/projects/... or https://...)"
          className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={handleApplyUrl}
          className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
        >
          Set URL
        </button>
      </div>
    </div>
  );
}
