"use client";

import React, { useState, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion, type Variants } from "framer-motion";
import {
  FolderGit2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import { Project } from "@/lib/types";
import { ProjectModal } from "./ProjectModal";

interface ProjectsSectionProps {
  projects: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const total = projects.length;

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  const handleSelect = (idx: number) => {
    if (idx === currentIndex) return;
    setDirection(idx > currentIndex ? 1 : -1);
    setCurrentIndex(idx);
  };

  // Keyboard navigation when user is interacting with the carousel
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  if (total === 0) {
    return null;
  }

  const currentProject = projects[currentIndex] || projects[0];
  const displayImage = currentProject.images?.[0] || "/projects/leetrevision.png";

  const slideVariants: Variants = {
    enter: (dir: number) => ({
      x: prefersReducedMotion ? 0 : dir > 0 ? 80 : -80,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.25 },
      },
    },
    exit: (dir: number) => ({
      x: prefersReducedMotion ? 0 : dir > 0 ? -80 : 80,
      opacity: 0,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
      },
    }),
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-20 border-t border-slate-200/60 dark:border-slate-800/60 relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-800/60 uppercase tracking-wider mb-3">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Featured Engineering</span>
          </div>
          <h2
            id="projects-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4"
          >
            Selected Projects & System Architectures
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Production-grade full-stack web applications, ML inference platforms, and cryptographic tools.
          </p>
        </div>

        {/* Project Selector Pills (Fast navigation between projects) */}
        {total > 1 && (
          <div
            className="flex items-center justify-center gap-2 mb-8 flex-wrap"
            aria-label="Project tabs"
          >
            {projects.map((p, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={p.id || p.slug || idx}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 scale-105"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
                  }`}
                  aria-pressed={isActive}
                >
                  <span className="font-mono text-xs opacity-70 mr-1.5">0{idx + 1}.</span>
                  <span>{p.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Carousel Container */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured projects display"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="relative max-w-5xl mx-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-3xl"
        >
          {/* Desktop Flanking Arrow Buttons */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Scroll to previous project"
                className="hidden md:flex absolute -left-6 lg:-left-7 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 items-center justify-center shadow-lg hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-110 active:scale-95 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Scroll to next project"
                className="hidden md:flex absolute -right-6 lg:-right-7 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 items-center justify-center shadow-lg hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-110 active:scale-95 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Single Display Card with Smooth Slide Transition */}
          <div className="relative min-h-[460px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentProject.id || currentProject.slug || currentIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-xl overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  {/* Left Column: Visual Project Preview */}
                  <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[460px] bg-slate-100 dark:bg-slate-800 group overflow-hidden">
                    <Image
                      src={displayImage}
                      alt={`Interactive preview for ${currentProject.title}`}
                      fill
                      priority
                      unoptimized={displayImage.startsWith("http")}
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    {/* Image Overlay & Modal Trigger */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedProject(currentProject)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedProject(currentProject);
                        }
                      }}
                      className="absolute inset-0 bg-slate-950/10 group-hover:bg-slate-950/30 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                      aria-label={`Learn more about ${currentProject.title}`}
                    />

                    {/* Status & Featured Badges */}
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      {currentProject.status === "in_progress" ? (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-500/95 text-white shadow-md">
                          In Progress
                        </span>
                      ) : (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-600/95 text-white shadow-md flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Completed</span>
                        </span>
                      )}

                      {currentProject.featured && (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-600/95 text-white shadow-md flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          <span>Featured</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Project Details & Actions */}
                  <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                      {/* Counter & Indicator */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                          Project {String(currentIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          Use arrows to browse
                        </span>
                      </div>

                      {/* Project Title */}
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight mb-3">
                        {currentProject.title}
                      </h3>

                      {/* Summary */}
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                        {currentProject.summary}
                      </p>

                      {/* Tech Tags */}
                      <div className="mb-6">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                          Technologies
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {currentProject.tech_tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/60"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Impact Bullets */}
                      {currentProject.bullets && currentProject.bullets.length > 0 && (
                        <div className="mb-6 space-y-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                            Key Deliverables
                          </span>
                          <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            {currentProject.bullets.slice(0, 3).map((bullet, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                                <span className="line-clamp-2">{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Actions bar */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
                      {currentProject.live_url && (
                        <a
                          href={currentProject.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
                        >
                          <span>Live Site</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}

                      {currentProject.github_url && (
                        <a
                          href={currentProject.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs sm:text-sm transition-all focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
                        >
                          <GithubIcon className="w-4 h-4" />
                          <span>Source Code</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedProject(currentProject)}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ml-auto"
                      >
                        <span>Learn More</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation Controls (Arrows + Dots) */}
          {total > 1 && (
            <div className="flex items-center justify-between mt-8 pt-4">
              {/* Left Arrow Button */}
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all font-medium text-xs sm:text-sm shadow-xs cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Previous project"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous Project</span>
              </button>

              {/* Indicator Dots */}
              <div className="flex items-center gap-2" aria-label="Project position indicators">
                {projects.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    className={`transition-all duration-300 rounded-full cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      idx === currentIndex
                        ? "w-8 h-2.5 bg-blue-600 shadow-sm shadow-blue-500/50"
                        : "w-2.5 h-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600"
                    }`}
                    aria-label={`Jump to project ${idx + 1} of ${total}`}
                    aria-current={idx === currentIndex ? "true" : undefined}
                  />
                ))}
              </div>

              {/* Right Arrow Button */}
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all font-medium text-xs sm:text-sm shadow-xs cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
                aria-label="Next project"
              >
                <span className="hidden sm:inline">Next Project</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Accessible Deep-Dive Modal */}
        <ProjectModal
          project={selectedProject}
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </section>
  );
}
