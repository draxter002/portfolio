"use client";

import React, { useState, useEffect } from "react";
import { PortfolioData } from "@/lib/types";
import { SkipLink } from "./ui/SkipLink";
import { Navbar } from "./Navbar";
import { HeroSection } from "./sections/HeroSection";
import { AboutSection } from "./sections/AboutSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { SkillsSection } from "./sections/SkillsSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { AchievementsSection } from "./sections/AchievementsSection";
import { ContactSection } from "./sections/ContactSection";
import { Footer } from "./Footer";
import { ChatLauncher } from "./chat/ChatLauncher";
import { ChatWindow } from "./chat/ChatWindow";

interface PortfolioClientProps {
  data: PortfolioData;
}

export function PortfolioClient({ data }: PortfolioClientProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const handleOpenChat = () => setIsChatOpen(true);
    window.addEventListener("open-portfolio-chat", handleOpenChat);
    return () => window.removeEventListener("open-portfolio-chat", handleOpenChat);
  }, []);

  const resumeUrl = data.currentResume?.file_path || data.profile.resume_url || "/resume.pdf";

  return (
    <div className="relative min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors">
      <SkipLink />

      {/* 1. Sticky Navbar */}
      <Navbar name={data.profile.name} resumeUrl={resumeUrl} />

      {/* Main Content Landmark */}
      <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
        {/* 2. Hero Section */}
        <HeroSection
          profile={data.profile}
          resumeUrl={resumeUrl}
          onOpenChat={() => setIsChatOpen(true)}
        />

        {/* 3. About Section */}
        <AboutSection profile={data.profile} />

        {/* 4. Projects Section */}
        <ProjectsSection projects={data.projects} />

        {/* 5. Skills Section */}
        <SkillsSection skillGroups={data.skillGroups} />

        {/* 6. Experience & Education Timeline */}
        <ExperienceSection experience={data.experience} education={data.education} />

        {/* 7. Achievements & Certifications Section */}
        <AchievementsSection achievements={data.achievements} />

        {/* 8. Contact Section */}
        <ContactSection profile={data.profile} />
      </main>

      {/* 9. Semantic Footer */}
      <Footer
        name={data.profile.name}
        githubUrl={data.profile.social_links?.github}
        linkedinUrl={data.profile.social_links?.linkedin}
        twitterUrl={data.profile.social_links?.twitter}
        email={data.profile.email}
      />

      {/* 10. AI Chatbot Floating Trigger & Dialog */}
      <ChatLauncher isOpen={isChatOpen} onToggle={() => setIsChatOpen(!isChatOpen)} />
      <ChatWindow isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}
