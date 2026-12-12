"use client";

import React from "react";
import Image from "next/image";
import { ExternalLink, CheckCircle2 } from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import { ProjectFormData } from "@/lib/validators";

interface ProjectCardPreviewProps {
  project: Partial<ProjectFormData>;
}

export function ProjectCardPreview({ project }: ProjectCardPreviewProps) {
  const displayImage = project.images?.[0] || "/projects/leetrevision.png";

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50 dark:bg-slate-900/40">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
        <span>Live Card Preview</span>
        <span className="text-[10px] text-blue-600 dark:text-blue-400">Updates as you type</span>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        {/* Preview Image */}
        <div className="relative w-full aspect-16/9 bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <Image
            src={displayImage}
            alt="Preview"
            fill
            unoptimized={displayImage.startsWith("http")}
            className="object-cover"
          />
          <div className="absolute top-3 right-3">
            {project.status === "in_progress" ? (
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500 text-white shadow-xs">
                In progress
              </span>
            ) : (
              project.featured && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-600 text-white shadow-xs">
                  Featured
                </span>
              )
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5">
          <h4 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-1">
            {project.title || "Untitled Project"}
          </h4>

          <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 line-clamp-2">
            {project.summary || "Project summary will appear here."}
          </p>

          {/* Tech tags */}
          <div className="flex flex-wrap gap-1 mb-4">
            {(project.tech_tags && project.tech_tags.length > 0
              ? project.tech_tags
              : ["Next.js", "TypeScript"]
            ).map((t, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                {t}
              </span>
            ))}
          </div>

          {/* Bullets */}
          {project.bullets && project.bullets.length > 0 && (
            <ul className="space-y-1 mb-4 text-[11px] text-slate-500 dark:text-slate-400">
              {project.bullets.slice(0, 2).map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-blue-500 shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <GithubIcon className="w-3 h-3" />
                <span>Code</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600 text-white">
                <span>Live</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            </div>
            <span className="text-blue-600 font-medium text-[11px]">Details</span>
          </div>
        </div>
      </div>
    </div>
  );
}
