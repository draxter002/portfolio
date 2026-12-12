"use client";

import React from "react";
import { Cpu, Terminal, Layers, Database, Sparkles, Wrench, BookOpen } from "lucide-react";
import { SkillGroup, Skill } from "@/lib/types";

interface SkillsSectionProps {
  skillGroups: (SkillGroup & { skills: Skill[] })[];
}

export function SkillsSection({ skillGroups }: SkillsSectionProps) {
  const getIconForGroup = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("language")) return Terminal;
    if (lower.includes("front")) return Layers;
    if (lower.includes("back") || lower.includes("data")) return Database;
    if (lower.includes("ml") || lower.includes("machine")) return Sparkles;
    if (lower.includes("tool") || lower.includes("devops")) return Wrench;
    return BookOpen;
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-20 border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-800/60 uppercase tracking-wider mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>Technical Proficiencies</span>
          </div>
          <h2
            id="skills-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4"
          >
            Skills & Core Competencies
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Practical experience across languages, modern frontend/backend frameworks, distributed data stores, ML, and computer science foundations.
          </p>
        </div>

        {/* Grouped Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skillGroups.map((group) => {
            const IconComponent = getIconForGroup(group.name);
            return (
              <div
                key={group.id || group.name}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 shadow-xs hover:border-blue-500/30 transition-all flex flex-col"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-base text-slate-900 dark:text-slate-100">
                    {group.name}
                  </h3>
                </div>

                {/* Badges without percentage bars */}
                <div className="flex flex-wrap gap-2 mt-auto pt-2">
                  {group.skills?.map((skill) => (
                    <span
                      key={skill.id || skill.name}
                      className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/60 hover:border-blue-400/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
