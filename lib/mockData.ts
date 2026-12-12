export const initialProfile = {
  name: "Agnik Paul",
  headline: "BTech CSE student building full-stack web apps and ML-powered products",
  about:
    "I am a BTech Computer Science and Engineering undergraduate at Jaypee Institute of Information Technology (JIIT), Noida (2023–2027), deeply enthusiastic about software engineering and systems development.\n\n" +
    "My core focus spans designing and building robust full-stack applications with Next.js, React, Supabase, and MongoDB, complemented by hands-on applied machine learning experience developing high-performance inference pipelines.\n\n" +
    "As an active competitive programmer with a rigorous foundation in algorithms and system architecture, I am currently seeking software engineering roles and internships where I can build impactful, accessible, and fast software products.",
  photo_url: "/avatar.png",
  email: "paulagnik9@gmail.com",
  social_links: {
    github: "https://github.com/draxter002",
    linkedin: "https://linkedin.com/in/agnik-paul",
    twitter: "https://x.com/PaulAgnik",
    email: "paulagnik9@gmail.com",
  },
  open_to_work: true,
  seo_title: "Agnik Paul | Software Engineer & BTech CSE Student",
  seo_description: "Portfolio of Agnik Paul, BTech CSE student at JIIT Noida (2023-2027) building full-stack web applications and ML-powered products.",
  chatbot_notes: "Career goals: Seeking software engineering roles and internships. Open to full-stack, backend, ML-adjacent and accessibility-focused work. Strong foundation in Data Structures, Algorithms, System Design, and Modern Web architectures.",
  chatbot_enabled: true,
  resume_url: "/resume.pdf",
};

export const initialProjects = [
  {
    title: "LeetRevision",
    slug: "leetrevision",
    summary: "Spaced-repetition tracker for LeetCode, Codeforces, AtCoder, CodeChef and GFG problems.",
    description: "LeetRevision is a production-grade spaced-repetition platform designed to help competitive programmers and technical interview candidates retain algorithms and problem-solving patterns. Features automated platform syncing, customizable forgetting curve schedules, and comprehensive timezone-aware streak tracking.",
    bullets: [
      "3-table Postgres schema secured with RLS and evolved through 10 non-destructive migrations",
      "8 serverless REST API routes handling problem submissions, user schedules, and sync metadata",
      "Manifest V3 browser extension for automated sync across competitive coding platforms",
      "Timezone-aware streak system with 23 unit tests ensuring bulletproof daily retention tracking",
      "Cron email reminders with dual-layer failover (Nodemailer to Resend) for zero-drop notifications",
      "Custom spaced-repetition scheduling algorithm based on modified SM-2 principles",
    ],
    tech_tags: [
      "Next.js 16 (App Router)",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "Supabase (PostgreSQL, Auth, RLS)",
      "TanStack Query",
      "Vercel Cron",
    ],
    live_url: "https://leetrevision.vercel.app", // TODO: Replace with your deployed URL
    github_url: "https://github.com/draxter002/leetrevision", // TODO: Replace with your repository URL
    images: ["/projects/leetrevision.png"],
    status: "completed",
    featured: true,
    published: true,
    sort_order: 1,
  },
  {
    title: "MediAssist",
    slug: "mediassist",
    summary: "Healthcare analytics platform with ML risk prediction and a BI-style dashboard.",
    description: "An intelligent healthcare analytics system combining machine learning inference with high-performance interactive data visualizations. Features sub-50ms inference times, explainable AI diagnostics, and responsive clinical metrics exploration.",
    bullets: [
      "Trained and evaluated 6 models across 3 conditions with SMOTE, GridSearchCV and 5-fold stratified CV (F1 up to 91.6%)",
      "SHAP explainability and recommendation engine mapping 40+ risk factors to plain-language guidance",
      "Two-service microservice architecture separating Next.js analytics frontend from FastAPI ML backend",
      "Singleton model manager cut inference latency by 35% (achieving sub-50ms response times)",
      "Google OAuth 2.0, bcrypt password hashing, and Pydantic schema validation for patient data security",
    ],
    tech_tags: [
      "Next.js",
      "MongoDB",
      "FastAPI",
      "scikit-learn",
      "Recharts",
      "Docker",
      "Kubernetes",
      "Render",
      "Vercel",
    ],
    live_url: "https://mediassist-health.vercel.app", // TODO: Replace with your deployed URL
    github_url: "https://github.com/draxter002/mediassist", // TODO: Replace with your repository URL
    images: ["/projects/mediassist.png"],
    status: "completed",
    featured: true,
    published: true,
    sort_order: 2,
  },
  {
    title: "Audio-Visual Steganography Framework",
    slug: "audio-visual-steganography",
    summary: "Embeds AES-256-CBC encrypted payloads in image and audio files using LSB substitution.",
    description: "A cryptographic steganography tool capable of hiding arbitrary encrypted data inside carrier media without perceptible perceptual distortion, utilizing key-seeded pseudorandom indexing for statistical defense against steganalysis.",
    bullets: [
      "Key-seeded pseudorandom indexing scheme preventing sequential detection attacks",
      "Processed large binary datasets and high-fidelity audio arrays with vectorized NumPy and SciPy operations",
      "Military-grade AES-256-CBC encryption layer with randomized initialization vectors",
    ],
    tech_tags: ["Python", "NumPy", "SciPy", "Pillow"],
    live_url: "", // TODO: Add demo link if hosted
    github_url: "https://github.com/draxter002/audio-visual-steganography", // TODO: Replace with your repository URL
    images: ["/projects/steganography.png"],
    status: "completed",
    featured: false,
    published: true,
    sort_order: 3,
  },
  {
    title: "AccessAudit",
    slug: "accessaudit",
    summary: "Accessibility audit tool that checks web pages against WCAG guidelines in real-time.",
    description: "A fast, automated accessibility evaluation tool that inspects DOM tree structure, color contrast ratios, ARIA attributes, and keyboard navigability to help developers build inclusive web experiences.",
    bullets: [
      "Real-time DOM analysis against WCAG 2.1 AA/AAA criteria",
      "Automated color contrast calculation with APCA and WCAG luminance formulas",
      "Interactive report generation with code-level fix recommendations",
    ],
    tech_tags: ["Next.js", "TypeScript", "Tailwind CSS", "Puppeteer", "Axe-core"],
    live_url: "", // TODO: Replace with live demo URL
    github_url: "https://github.com/draxter002/accessaudit", // TODO: Replace with GitHub URL
    images: ["/projects/accessaudit.png"],
    status: "in_progress",
    featured: false,
    published: true,
    sort_order: 4,
  },
];

export const initialSkillGroups = [
  {
    name: "Languages",
    sort_order: 1,
    skills: ["Python", "JavaScript", "TypeScript", "C/C++", "SQL"],
  },
  {
    name: "Frontend",
    sort_order: 2,
    skills: ["React", "Next.js", "Tailwind CSS", "HTML/CSS", "Recharts"],
  },
  {
    name: "Backend and Data",
    sort_order: 3,
    skills: [
      "Node.js",
      "Express.js",
      "FastAPI",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Supabase",
      "REST APIs",
      "OAuth 2.0",
    ],
  },
  {
    name: "ML and Data",
    sort_order: 4,
    skills: ["scikit-learn", "NumPy", "SciPy", "SHAP", "Pillow"],
  },
  {
    name: "Tools and DevOps",
    sort_order: 5,
    skills: ["Git", "Postman", "Docker", "Kubernetes", "Vercel", "Render"],
  },
  {
    name: "CS Fundamentals",
    sort_order: 6,
    skills: ["DSA", "Operating Systems", "DBMS", "Computer Networks", "OOP", "SDLC"],
  },
];

export const initialExperience = [
  {
    role: "React.js Developer Intern",
    company: "Codetech IT Solutions",
    start_date: "Jul 2026",
    end_date: "Aug 2026",
    location: "Remote",
    bullets: [
      "6-week remote, project-based engineering internship focused on front-end development",
      "Built interactive features with JavaScript, HTML, CSS, and integrated serverless REST APIs",
      "Managed client application state with clean React component architectures and hooks",
      "Collaborated with an agile engineering team on development, testing, and debugging",
      "Participated in rigorous code reviews and incorporated peer feedback to maintain clean code standards",
    ],
    sort_order: 1,
  },
];

export const initialEducation = [
  {
    institution: "Jaypee Institute of Information Technology (JIIT), Noida",
    degree: "BTech in Computer Science and Engineering",
    start_year: "2023",
    end_year: "2027",
    coursework: [
      "Data Structures and Algorithms",
      "Operating Systems",
      "Database Management Systems",
      "Computer Networks",
      "Software Development Life Cycle (SDLC)",
      "Object-Oriented Programming (OOP)",
      "Computer Organization and Architecture",
    ],
    sort_order: 1,
  },
];

export const initialAchievements = [
  {
    title: "Python Essentials",
    type: "certification",
    issuer: "Cisco Networking Academy",
    date: "2024",
    url: "https://www.credly.com/org/cisco",
    sort_order: 1,
  },
  {
    title: "Prompt Design in Vertex AI",
    type: "certification",
    issuer: "Google Cloud",
    date: "2025",
    url: "https://www.cloudskillsboost.google",
    sort_order: 2,
  },
  {
    title: "College-wide Events Organizer & Lead",
    type: "achievement",
    issuer: "JIIT Noida",
    date: "2024",
    url: "",
    sort_order: 3,
  },
];
