'use client';

import { motion } from 'framer-motion';
import { Github, ChevronDown, Download } from 'lucide-react';

export default function Hero() {
  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollDown = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-center items-center bg-gray-50 text-gray-900 overflow-hidden">
      {/* Navigation Bar */}
      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="absolute top-0 left-0 right-0 flex justify-between items-center px-8 py-6 z-10"
      >
        <div className="text-2xl font-bold text-gray-900">Portfolio</div>
        <div className="flex items-center gap-6">
          <a 
            href="/resume.pdf"
            download
            className="px-6 py-2 bg-gray-900 text-white rounded-full font-semibold hover:bg-gray-800 transition-all hover:scale-105 flex items-center gap-2"
          >
            <Download size={20} />
            Download CV
          </a>
          <a 
            href="https://github.com/draxter002" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:scale-110 transition-transform text-gray-900"
          >
            <Github size={28} />
          </a>
          <button 
            onClick={scrollToContact}
            className="px-6 py-2 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-all hover:scale-105"
          >
            Contact Me
          </button>
        </div>
      </motion.nav>

      {/* Hero Content */}
      <div className="text-center px-4 z-10">
        <motion.h1 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-7xl md:text-9xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-500 bg-clip-text text-transparent"
        >
          Agnik Paul
        </motion.h1>
        
        <motion.p 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-xl md:text-3xl text-gray-600 font-light"
        >
          Full Stack Developer & UI/UX Enthusiast
        </motion.p>
      </div>

      {/* Scroll Down Indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="absolute bottom-10 cursor-pointer"
        onClick={scrollDown}
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ChevronDown size={40} className="text-gray-600 opacity-70 hover:opacity-100 transition-opacity" />
        </motion.div>
      </motion.div>

      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0]
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-20 -right-20 w-96 h-96 bg-blue-200 rounded-full opacity-30 blur-3xl"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, -90, 0]
          }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute -bottom-20 -left-20 w-96 h-96 bg-purple-200 rounded-full opacity-30 blur-3xl"
        />
      </div>
    </section>
  );
}
