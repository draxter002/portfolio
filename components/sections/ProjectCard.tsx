"use client";

import React from "react";
import Image from "next/image";
import { ExternalLink, CheckCircle2, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import { Project } from "@/lib/types";

interface ProjectCardProps {
  project: Project;
  onOpenDetails: (project: Project) => void;
}

export function ProjectCard({ project, onOpenDetails }: ProjectCardProps) {
  const displayImage = project.images?.[0] || "/projects/leetrevision.png";

  return (
    <div className="group relative flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-500/40 transition-all duration-300">
      {/* Top Banner Image (Clickable to open modal) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetails(project)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetails(project);
          }
        }}
        className="relative w-full aspect-16/9 bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
        aria-label={`View detailed modal for ${project.title}`}
      >
        <Image
          src={displayImage}
          alt={`Preview image of ${project.title}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
          <span className="text-xs font-semibold text-white bg-blue-600/90 backdrop-blur-xs px-2.5 py-1 rounded-md inline-flex items-center gap-1">
            <span>Learn More</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          {project.status === "in_progress" ? (
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-500/90 text-white shadow-xs">
              In progress
            </span>
          ) : (
            project.featured && (
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-600/90 text-white shadow-xs">
                Featured
              </span>
            )
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6 flex flex-col flex-1">
        {/* Title and Modal Trigger */}
        <div className="mb-2">
          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="text-left group/title font-bold text-xl text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            <span>{project.title}</span>
          </button>
        </div>

        {/* One-line Description */}
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 line-clamp-2 leading-relaxed">
          {project.summary}
        </p>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5 mb-5" aria-label="Technologies used">
          {project.tech_tags.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-xs font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/60"
            >
              {tag}
            </span>
          ))}
          {project.tech_tags.length > 5 && (
            <span className="px-2 py-0.5 text-xs font-medium rounded-md bg-slate-50 dark:bg-slate-800/50 text-slate-500">
              +{project.tech_tags.length - 5}
            </span>
          )}
        </div>

        {/* Key Impact Bullets (first 2) */}
        {project.bullets && project.bullets.length > 0 && (
          <ul className="space-y-1.5 mb-6 text-xs text-slate-600 dark:text-slate-400 flex-1">
            {project.bullets.slice(0, 2).map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{bullet}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Card Footer: Live and GitHub buttons */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3 mt-auto">
          <div className="flex items-center gap-2">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`GitHub code repository for ${project.title}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <GithubIcon className="w-3.5 h-3.5" />
                <span>Code</span>
              </a>
            )}

            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Live website for ${project.title}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>Live</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline p-1 focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
