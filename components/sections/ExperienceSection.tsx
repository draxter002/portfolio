"use client";

import React from "react";
import { Briefcase, GraduationCap, Calendar, MapPin, CheckCircle2 } from "lucide-react";
import { Experience, Education } from "@/lib/types";

interface ExperienceSectionProps {
  experience: Experience[];
  education: Education[];
}

export function ExperienceSection({ experience, education }: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="py-20 border-t border-slate-200/60 dark:border-slate-800/60"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-800/60 uppercase tracking-wider mb-3">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Career & Academic Journey</span>
          </div>
          <h2
            id="experience-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-4"
          >
            Experience & Education
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Practical software engineering internships alongside foundational computer science coursework.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Work Experience Column */}
          <div>
            <div className="flex items-center gap-2.5 mb-8">
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Work Experience
              </h3>
            </div>

            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 space-y-10">
              {experience.map((exp) => (
                <div key={exp.id} className="relative">
                  {/* Timeline dot */}
                  <div
                    className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-blue-600 ring-4 ring-white dark:ring-[#090d16]"
                    aria-hidden="true"
                  />

                  <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{exp.start_date} – {exp.end_date}</span>
                    </span>

                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {exp.role}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-3 text-sm font-medium text-slate-600 dark:text-slate-300 mb-3">
                      <span>{exp.company}</span>
                      {exp.location && (
                        <span className="text-xs text-slate-400 dark:text-slate-400 inline-flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{exp.location}</span>
                        </span>
                      )}
                    </div>

                    {exp.bullets && exp.bullets.length > 0 && (
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {exp.bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education Column */}
          <div>
            <div className="flex items-center gap-2.5 mb-8">
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Education
              </h3>
            </div>

            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 space-y-10">
              {education.map((edu) => (
                <div key={edu.id} className="relative">
                  {/* Timeline dot */}
                  <div
                    className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-indigo-600 ring-4 ring-white dark:ring-[#090d16]"
                    aria-hidden="true"
                  />

                  <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{edu.start_year} – {edu.end_year}</span>
                    </span>

                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {edu.degree}
                    </h4>

                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-3">
                      {edu.institution}
                    </p>

                    {edu.coursework && edu.coursework.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Key Relevant Coursework:
                        </span>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {edu.coursework.map((course, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                            >
                              {course}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
