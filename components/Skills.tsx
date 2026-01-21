'use client';

import { motion } from 'framer-motion';

const skills = [
  { name: 'React', icon: '⚛️', color: 'from-cyan-400 to-blue-500' },
  { name: 'Next.js', icon: '▲', color: 'from-gray-700 to-gray-900', textColor: 'text-gray-900' },
  { name: 'TypeScript', icon: 'TS', color: 'from-blue-500 to-blue-700', textColor: 'text-blue-600' },
  { name: 'Node.js', icon: '🟢', color: 'from-green-500 to-green-700' },
  { name: 'TailwindCSS', icon: '💨', color: 'from-cyan-400 to-teal-500' },
  { name: 'Python', icon: '🐍', color: 'from-blue-400 to-green-500' },
  { name: 'AWS', icon: '☁️', color: 'from-orange-500 to-yellow-600' },
  { name: 'C++', icon: '/icons/icons8-c++.svg', color: 'from-blue-500 to-blue-700', isImage: true },
  { name: 'HTML', icon: '/icons/html.png', color: 'from-blue-500 to-orange-700', isImage: true },
  { name: 'javascript', icon: '/icons/icons8-javascript.svg', color: 'from-blue-500 to-yellow-700', isImage: true },
  { name: 'SQL', icon: '/icons/sql-server.png', color: 'from-blue-500 to-yellow-700', isImage: true }
];

export default function Skills() {
  return (
    <section id="skills" className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            Skills & Technologies
          </h2>
          <p className="text-xl text-gray-600">
            Tools and technologies I work with
          </p>
        </motion.div>

        {/* Skills Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {skills.map((skill, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="relative group"
            >
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 h-full flex flex-col items-center justify-center">
                {/* Gradient Border Effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${skill.color} rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity`} />
                
                {/* Icon */}
                {skill.isImage ? (
                  <img 
                    src={skill.icon} 
                    alt={skill.name}
                    className="w-16 h-16 mb-4 group-hover:scale-110 transition-transform"
                  />
                ) : (
                  <div className={`text-5xl mb-4 group-hover:scale-110 transition-transform font-bold ${skill.textColor || ''}`}>
                    {skill.icon}
                  </div>
                )}
                
                {/* Skill Name */}
                <h3 className="text-xl font-bold text-gray-800 text-center">
                  {skill.name}
                </h3>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 text-center"
        >
          <p className="text-gray-600 text-lg">
            Always learning and exploring new technologies
          </p>
        </motion.div>
      </div>
    </section>
  );
}
