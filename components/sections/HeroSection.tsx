"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  FileDown,
  Mail,
  BotMessageSquare,
  Sparkles,
} from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/Icons";
import { Profile } from "@/lib/types";

interface HeroSectionProps {
  profile: Profile;
  resumeUrl?: string;
  onOpenChat?: () => void;
}

export function HeroSection({ profile, resumeUrl = "/resume.pdf", onOpenChat }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  const handleOpenChat = () => {
    if (onOpenChat) {
      onOpenChat();
    } else {
      window.dispatchEvent(new CustomEvent("open-portfolio-chat"));
    }
  };

  const socialLinks = profile.social_links || {};

  return (
    <section
      id="hero"
      aria-label="Hero Introduction"
      className="relative min-h-[85vh] flex items-center justify-center pt-24 pb-16 overflow-hidden"
    >
      {/* Background ambient lighting/pattern */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none opacity-40 dark:opacity-20"
        aria-hidden="true"
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-gradient-to-tr from-blue-500/20 to-indigo-500/30 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Availability Badge */}
        {profile.open_to_work && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 mb-6 shadow-xs"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span>Open to SWE Roles & Internships</span>
          </motion.div>
        )}

        {/* Main Heading */}
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.1] mb-6"
        >
          {profile.name}
        </motion.h1>

        {/* Pitch line */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg sm:text-xl md:text-2xl font-normal text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          {profile.headline}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4 mb-10"
        >
          <a
            href="#projects"
            className="inline-flex items-center gap-2 px-6 py-3 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl shadow-md hover:shadow-lg transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 active:scale-95"
          >
            <span>View Projects</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            download="Agnik_Paul_Resume.pdf"
            className="inline-flex items-center gap-2 px-6 py-3 text-base font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-xl shadow-xs transition-all focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95"
          >
            <FileDown className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>Download Resume</span>
          </a>
        </motion.div>

        {/* Social Icons */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center justify-center gap-3 mb-8"
          aria-label="Social profiles"
        >
          {socialLinks.github && (
            <a
              href={socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 hover:scale-105 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <GithubIcon className="w-5 h-5" />
            </a>
          )}

          {socialLinks.linkedin && (
            <a
              href={socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 hover:scale-105 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <LinkedinIcon className="w-5 h-5" />
            </a>
          )}

          {socialLinks.twitter && (
            <a
              href={socialLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter) Profile"
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 hover:scale-105 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <TwitterIcon className="w-5 h-5" />
            </a>
          )}

          {socialLinks.email && (
            <a
              href={`mailto:${socialLinks.email}`}
              aria-label="Email Agnik"
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 hover:scale-105 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Mail className="w-5 h-5" />
            </a>
          )}
        </motion.div>

        {/* AI Assistant Prompt Banner */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="inline-block"
        >
          <button
            type="button"
            onClick={handleOpenChat}
            className="group inline-flex items-center gap-2.5 px-4 py-2 text-sm font-medium rounded-full border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 transition-all focus-visible:ring-2 focus-visible:ring-blue-500 shadow-xs"
            aria-label="Ask my AI assistant about me"
          >
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-pulse" />
            <span>Ask my AI assistant about my background & tech stack</span>
            <BotMessageSquare className="w-4 h-4 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
