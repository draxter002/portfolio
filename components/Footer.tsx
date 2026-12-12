"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, ArrowUp } from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/Icons";

interface FooterProps {
  name?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  email?: string;
}

export function Footer({
  name = "Agnik Paul",
  githubUrl = "https://github.com/draxter002",
  linkedinUrl = "https://linkedin.com/in/agnik-paul",
  twitterUrl = "https://x.com/PaulAgnik",
  email = "paulagnik9@gmail.com",
}: FooterProps) {
  // Defer year computation to the client to avoid "unstable new Date()" prerender error
  // in Next.js 16 cacheComponents mode. The static shell renders with the build year
  // and hydration instantly fills in the live year — no flash since they match.
  const [currentYear, setCurrentYear] = useState(2025);
  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-[#070b13]/50 py-12 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left branding */}
          <div className="text-center md:text-left">
            <Link
              href="#hero"
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
            >
              {name}
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
              BTech CSE student at JIIT Noida (2023–2027) building full-stack web apps and ML-powered products.
            </p>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <GithubIcon className="w-4 h-4" />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <LinkedinIcon className="w-4 h-4" />
            </a>
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter) Profile"
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <TwitterIcon className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${email}`}
              aria-label="Send Email"
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>

          {/* Back to top button */}
          <div className="flex items-center gap-4">
            <a
              href="#hero"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md p-1"
              aria-label="Back to top of page"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p suppressHydrationWarning>© {currentYear} {name}. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with Next.js App Router, Tailwind CSS, and Supabase.
          </p>
        </div>
      </div>
    </footer>
  );
}
