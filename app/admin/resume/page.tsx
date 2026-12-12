"use client";

import React, { useState, useEffect } from "react";
import { ExternalLink, Calendar, CheckCircle2 } from "lucide-react";
import { ResumeRecord } from "@/lib/types";
import { ResumeUploader } from "@/components/admin/ResumeUploader";
import { createClient } from "@/lib/supabase/client";
import { triggerRevalidation } from "@/lib/revalidate";

export default function AdminResumePage() {
  const [currentResume, setCurrentResume] = useState<string>("/resume.pdf");
  const [localMeta, setLocalMeta] = useState<{ size: number; uploadedAt: string | null } | null>(null);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);

  const fetchResumes = async () => {
    let foundRemote = false;
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("resumes")
        .select("*")
        .order("uploaded_at", { ascending: false });

      if (data && data.length > 0) {
        foundRemote = true;
        setResumes(data as ResumeRecord[]);
        const active = data.find((r) => r.is_current) || data[0];
        setCurrentResume(active.file_path);
      }
    } catch {}

    if (!foundRemote) {
      try {
        const res = await fetch("/api/admin/upload-resume");
        if (res.ok) {
          const json = (await res.json()) as {
            success: boolean;
            url?: string;
            size?: number;
            uploadedAt?: string | null;
          };
          if (json.success && json.url) {
            setCurrentResume(json.url);
            setLocalMeta({
              size: json.size ?? 0,
              uploadedAt: json.uploadedAt ?? null,
            });
          }
        }
      } catch {}
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleUploadSuccess = async (newUrl: string) => {
    setCurrentResume(newUrl);
    await fetchResumes();
    await triggerRevalidation();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Resume Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Upload and version your official CV/Resume. The public website navbar and hero always deliver the active document.
        </p>
      </div>

      <ResumeUploader
        currentResumeUrl={currentResume}
        onUploadSuccess={handleUploadSuccess}
      />

      {/* Version History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
          Version History & Archives
        </h2>

        {resumes.length === 0 ? (
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="truncate">
                Active Resume: <strong className="font-mono">{currentResume}</strong>
                {localMeta && localMeta.size > 0 && (
                  <>
                    {" "}
                    ({(localMeta.size / 1024).toFixed(1)} KB
                    {localMeta.uploadedAt
                      ? ` · Updated ${new Date(localMeta.uploadedAt).toLocaleString()}`
                      : ""}
                    )
                  </>
                )}
              </span>
            </div>
            <a
              href={currentResume}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 font-medium hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>View</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <div className="space-y-2.5">
            {resumes.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold uppercase ${
                      rec.is_current
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400"
                    }`}
                  >
                    {rec.is_current ? "Active" : "Archived"}
                  </span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-sm">
                    {rec.file_path}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(rec.uploaded_at).toLocaleDateString()}</span>
                  </span>
                  <a
                    href={rec.file_path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    <span>Download</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
