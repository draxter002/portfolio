"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { User, Code2, BrainCircuit, Trophy } from "lucide-react";

import { Profile } from "@/lib/types";

interface AboutSectionProps {
  profile?: Profile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  const highlights = [
    {
      icon: Code2,
      title: "Full-Stack Web Development",
      description: "Architecting responsive, high-performance web applications using Next.js 16, React 19, TypeScript, and modern relational/NoSQL databases.",
    },
    {
      icon: BrainCircuit,
      title: "Applied Machine Learning",
      description: "Training, evaluating, and serving predictive ML models with sub-50ms inference, SHAP explainability, and microservice backends.",
    },
    {
      icon: Trophy,
      title: "Algorithms & Competitive Coding",
      description: "Active problem solver with deep foundation in Data Structures, Algorithms, and System Design fundamentals across major competitive platforms.",
    },
  ];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-20 border-t border-slate-200/60 dark:border-slate-800/60"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-800/60 uppercase tracking-wider mb-3">
            <User className="w-3.5 h-3.5" />
            <span>About Me</span>
          </div>
          <h2
            id="about-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            Engineering scalable web apps & intelligent systems
          </h2>
        </div>

        {/* 3-4 sentence narrative */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs mb-12 leading-relaxed text-slate-600 dark:text-slate-300 text-base sm:text-lg"
        >
          {profile?.about ? (
            profile.about.split("\n\n").map((para, i) => (
              <p key={i} className={i !== 0 ? "mt-4" : ""}>
                {para}
              </p>
            ))
          ) : (
            <>
              <p className="mb-4">
                I am a BTech Computer Science and Engineering undergraduate at Jaypee Institute of Information Technology (JIIT), Noida (2023–2027), deeply enthusiastic about software engineering and systems development.
              </p>
              <p className="mb-4">
                My core focus spans designing and building robust full-stack applications with Next.js, React, Supabase, and MongoDB, complemented by hands-on applied machine learning experience developing high-performance inference pipelines.
              </p>
              <p>
                As an active competitive programmer with a rigorous foundation in algorithms and system architecture, I am currently seeking software engineering roles and internships where I can build impactful, accessible, and fast software products.
              </p>
            </>
          )}
        </motion.div>

        {/* Key Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-blue-500/30 transition-all shadow-xs"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-normal">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
