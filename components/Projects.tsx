'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const projects = [
  {
    title: 'ToonTown',
    description: 'A portal to your beautiful childhood ',
    fullDescription: 'CAN YOU RECALL YOUR SWEET CHILDHOOD DAYS,WHEN IT IS RAINING HEAVILY OUTSIDE.YOUR MOM HAS ALLOWED YOU TO TAKE A DAY OFF FROM YOUR SCHOOL AND YOU RUSH TO THE TV REMOTE TO WATCH YOUR FAVOURITE CARTOON.WE ALL MISS THOSE DAYS.SO TO RELIVE THOSE DAYS AS ADULTS I MADE THIS WEBSITE WHERE YOU WILL BE ABLE TO HEAR FROM YOUR FAVOURITE CARTOON CHARACTERS ',
    backgroundImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
    backgroundStyle: 'code',
    link: '',
    githubLink: ''
  },
  {
    title: 'SASSBOT',
    description: 'YOUR PERFECT COMPANION FOR YOUR AWKWARD MOMENTS',
    fullDescription: 'EVER FOUND YOURSELF IN A SITUATION WHERE YOUR BULLY FRIEND IS TEASING AND YOU DO NOT KNOW WHAT TO SAY,OR REPLY A MESSAGE WITH JUST EMOJI OR IN GENERAL WHAT TO REPLY TO A MESSAGE BECAUSE LET US JUST ACCEPT IT YOU AND I BOTH STRUGGLE AT THESE SITUATIONS.SO I MADE SASSBOT AN AI APPLICATION FOR THE SOCIALLY AWKWARD PEOPLE JUST LIKE US! ',
    backgroundImage: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&q=80',
    backgroundStyle: 'laptop',
    link: '',
    githubLink: ''
  },
  {
    title: 'Steganography',
    description: 'Being broke is just a click away',
    fullDescription: 'EVER RECEIVED A NEWS WHERE A PERSON AFTER CLICKING ON A PHOTO,VIDEO OR ANY OTHER FILE,HIS/HER BANK ACCOUNT IS COMPLETELY DRAINED!!!!THIS IS WHERE STEGANOGRAPHY COMES IN ,STEGANOGRAPHY IS A PROCESS OF HIDING MALICIOUS CODE IN A FILE WITHOUT ACTUALLY CHANGING THE FILE.SINCE I AM TOO KIND HEARTED TO SEE YOU GO BROKE,I REPLACED THE MALICIOUS CODE WITH HIDDEN MESSAGE BUT THE WORKING OF STEGANOGRAPHY REMAINS THE SAME',
    backgroundImage: 'https://www.protectstar.com/uploads/blog/fa5fbbbd981bb1a4eb581b1cd01e81e9.webp?v=0.1',
    backgroundStyle: 'code',
    link: 'https://steganography.approjects.me/',
    githubLink: 'https://github.com/draxter002/Stegnography-Framework'
  },
  {
    title: 'Portfolio Generator',
    description: 'Create stunning portfolios with customizable templates',
    fullDescription: 'A dynamic portfolio builder that allows users to create professional websites without coding. Features multiple pre-designed templates, drag-and-drop interface for easy customization, real-time preview, custom domain support, SEO optimization tools, responsive design for all devices, and one-click deployment. Built with Next.js and Framer Motion for smooth animations.',
    backgroundImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
    backgroundStyle: 'laptop',
    link: '',
    githubLink: ''
  }
];

export default function Projects() {
  const [messageType, setMessageType] = useState<'project' | 'github' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const handleViewProject = (link: string) => {
    if (!link || link === '') {
      setMessageType('project');
      setTimeout(() => setMessageType(null), 3000);
    } else {
      window.open(link, '_blank');
    }
  };

  const handleGithub = (link: string) => {
    if (!link || link === '') {
      setMessageType('github');
      setTimeout(() => setMessageType(null), 3000);
    } else {
      window.open(link, '_blank');
    }
  };

  const nextProject = () => {
    setCurrentIndex((prev) => (prev + 1) % projects.length);
    setShowFullDescription(false);
  };

  const prevProject = () => {
    setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length);
    setShowFullDescription(false);
  };

  const currentProject = projects[currentIndex];
  return (
    <section id="projects" className="min-h-screen bg-gray-900 py-20 px-4 md:px-12 lg:px-16">
      <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 flex flex-col items-center justify-center"
        >
          <h2 className="text-6xl md:text-7xl font-bold text-white mb-4">
            Featured Projects
          </h2>
          <p className="text-2xl text-gray-400">
            Some of my recent work
          </p>
        </motion.div>

        {/* Carousel Container */}
        <div className="relative max-w-4xl mx-auto">
          {/* Left Arrow */}
          <button
            onClick={prevProject}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-16 z-10 bg-white/10 backdrop-blur-sm border border-white/20 text-white p-4 rounded-full hover:bg-white/20 transition-all hover:scale-110"
            aria-label="Previous project"
          >
            <ChevronLeft size={32} />
          </button>

          {/* Right Arrow */}
          <button
            onClick={nextProject}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-16 z-10 bg-white/10 backdrop-blur-sm border border-white/20 text-white p-4 rounded-full hover:bg-white/20 transition-all hover:scale-110"
            aria-label="Next project"
          >
            <ChevronRight size={32} />
          </button>

          {/* Single Project Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.4 }}
              className="group relative h-[420px] lg:h-[450px] rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300"
            >
              {/* Background Image */}
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${currentProject.backgroundImage})` }}
              />
              
              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/40 group-hover:from-black/95 group-hover:via-black/70 transition-all duration-300" />
              
              {/* Card Content */}
              <div className="relative h-full p-10 flex flex-col justify-center items-center text-center">
                {/* Project Info */}
                <h3 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                  {currentProject.title}
                </h3>
                
                {/* Action Buttons */}
                <div className="flex gap-6 mb-8">
                  <button 
                    onClick={() => handleViewProject(currentProject.link)}
                    className="px-8 py-4 text-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-lg font-semibold hover:bg-white/20 transition-all flex items-center justify-center gap-2 group-hover:scale-105"
                  >
                    View Project
                  </button>
                  <button 
                    onClick={() => handleGithub(currentProject.githubLink)}
                    className="px-8 py-4 text-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-lg font-semibold hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                  >
                    GitHub
                  </button>
                </div>

                {/* Description with Read More */}
                <div className="max-w-2xl">
                  {!showFullDescription ? (
                    <>
                      <p className="text-gray-200 text-lg lg:text-xl mb-3 max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-gray-700">
                        {currentProject.description}
                      </p>
                      {currentProject.fullDescription && currentProject.fullDescription.length > 200 && (
                        <button
                          onClick={() => setShowFullDescription(true)}
                          className="text-blue-400 hover:text-blue-300 font-semibold transition-colors underline"
                        >
                          Read More
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-gray-700 px-4">
                        <p className="text-gray-200 text-base lg:text-lg mb-4">
                          {currentProject.fullDescription}
                        </p>
                      </div>
                      <button
                        onClick={() => setShowFullDescription(false)}
                        className="text-blue-400 hover:text-blue-300 font-semibold transition-colors underline mt-2"
                      >
                        Show Less
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Decorative gradient on hover */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          </AnimatePresence>

          {/* Indicators */}
          <div className="flex justify-center gap-2 mt-8">
            {projects.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'bg-white w-8' 
                    : 'bg-white/30 hover:bg-white/50'
                }`}
                aria-label={`Go to project ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Not Hosted Message */}
        <AnimatePresence>
          {messageType && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-gray-800 border border-gray-700 text-white px-6 py-4 rounded-lg shadow-2xl"
            >
              {messageType === 'project' ? (
                <>
                  <p className="text-lg font-semibold">⚠️ This project is not yet hosted</p>
                  <p className="text-sm text-gray-300">This project is currently not available online.</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-semibold">⚠️ This project has no GitHub repository</p>
                  <p className="text-sm text-gray-300">The source code is not publicly available.</p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
