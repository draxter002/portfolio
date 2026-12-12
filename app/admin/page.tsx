import React from "react";
import Link from "next/link";
import {
  FolderGit2,
  Cpu,
  Briefcase,
  GraduationCap,
  Award,
  ArrowRight,
  UserCheck,
  Bot,
  ExternalLink,
} from "lucide-react";
import { getPortfolioData } from "@/lib/data";

export default async function AdminDashboardPage() {
  const data = await getPortfolioData();

  const totalSkills = data.skillGroups.reduce(
    (acc, g) => acc + (g.skills?.length || 0),
    0
  );

  const stats = [
    {
      label: "Projects",
      count: data.projects.length,
      detail: `${data.projects.filter((p) => p.status === "completed").length} Completed`,
      href: "/admin/projects",
      icon: FolderGit2,
      color: "blue",
    },
    {
      label: "Skills & Badges",
      count: totalSkills,
      detail: `${data.skillGroups.length} Groups`,
      href: "/admin/skills",
      icon: Cpu,
      color: "emerald",
    },
    {
      label: "Experience",
      count: data.experience.length,
      detail: "Work History",
      href: "/admin/experience",
      icon: Briefcase,
      color: "indigo",
    },
    {
      label: "Education",
      count: data.education.length,
      detail: "Degrees & Coursework",
      href: "/admin/education",
      icon: GraduationCap,
      color: "amber",
    },
    {
      label: "Achievements",
      count: data.achievements.length,
      detail: "Certifications & Awards",
      href: "/admin/achievements",
      icon: Award,
      color: "purple",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-xl shadow-blue-500/10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full inline-block mb-3">
            Admin Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, Agnik!
          </h1>
          <p className="text-sm text-blue-100 mt-1 max-w-xl">
            Manage your projects, career timeline, AI chatbot ground truth, and profile assets in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-600 hover:bg-blue-50 font-semibold text-xs sm:text-sm shadow-md transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-blue-500/40 hover:shadow-lg transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                  {s.count}
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {s.label}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center justify-between">
                <span>{s.detail}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
              </p>
            </Link>
          );
        })}
      </div>

      {/* Quick Access Links */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-white dark:bg-slate-900/40">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Quick Configuration
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/admin/profile"
            className="flex items-center gap-3.5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Edit Bio & SEO
              </h4>
              <p className="text-xs text-slate-500">
                Update pitch line, availability status, and Open Graph tags
              </p>
            </div>
          </Link>

          <Link
            href="/admin/chatbot"
            className="flex items-center gap-3.5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                AI Assistant Grounding
              </h4>
              <p className="text-xs text-slate-500">
                Update custom notes, career goals, and online/offline switch
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
