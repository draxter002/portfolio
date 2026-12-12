"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderGit2,
  Cpu,
  Briefcase,
  GraduationCap,
  Award,
  UserCheck,
  Bot,
  FileDown,
  Settings,
} from "lucide-react";

export function AdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Projects", href: "/admin/projects", icon: FolderGit2 },
    { label: "Skills", href: "/admin/skills", icon: Cpu },
    { label: "Experience", href: "/admin/experience", icon: Briefcase },
    { label: "Education", href: "/admin/education", icon: GraduationCap },
    { label: "Achievements", href: "/admin/achievements", icon: Award },
    { label: "Profile & SEO", href: "/admin/profile", icon: UserCheck },
    { label: "AI Chatbot", href: "/admin/chatbot", icon: Bot },
    { label: "Resume", href: "/admin/resume", icon: FileDown },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <aside
      className="w-full md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 shrink-0 flex flex-col justify-between"
      aria-label="Admin Navigation"
    >
      <div className="space-y-1">
        <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Portfolio Content
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname?.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-xs text-slate-500">
        <p className="font-semibold text-slate-700 dark:text-slate-300">Live Sync Active</p>
        <p className="mt-0.5">Saves instantly trigger cache revalidation on the live site.</p>
      </div>
    </aside>
  );
}
