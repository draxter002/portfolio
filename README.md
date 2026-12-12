# Agnik Paul — Personal Portfolio & AI Career Assistant

A complete, production-ready personal portfolio website for **Agnik Paul**, a BTech Computer Science student at Jaypee Institute of Information Technology (JIIT Noida, 2023–2027) applying for fresher software engineering roles and internships.

Built with modern web technologies and architectural best practices: Next.js 16 (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, RLS, Storage), Framer Motion, and a grounded AI Chatbot with real-time streaming.

---

## 🚀 Key Features

- **Single-Page Architecture**: Smooth-scroll anchors connecting Hero, About, Projects, Skills, Experience, Education, Achievements, and Contact.
- **AI Career Chatbot**: Real-time streaming assistant answering visitors' questions regarding Agnik's projects (LeetRevision, MediAssist), tech stack, and internship availability, strictly grounded in live database content.
- **Protected Admin Panel (`/admin`)**: Owner-only management interface with Supabase Auth, Row-Level Security (RLS), drag-and-drop sortable lists, project card live preview, image and resume uploaders, and instant cache revalidation (`revalidatePath`).
- **Accessible (WCAG AA)**: High contrast, keyboard navigation, visible focus rings, skip-to-content link, semantic HTML landmarks (`header`, `nav`, `main`, `section`, `footer`), `prefers-reduced-motion` compliance, and modal focus traps.
- **Theme Modes**: Modern light and dark themes with system preference detection and localStorage persistence.
- **SEO & Performance**: Open Graph tags, Twitter card, dynamic `sitemap.xml`, `robots.txt` (disallowing admin routes), and optimized images.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (vanilla CSS variables + dark variant)
- **Database & Storage**: Supabase (PostgreSQL, Row Level Security, Storage Buckets) via `@supabase/ssr`
- **Validation**: Zod schemas
- **Drag-and-Drop**: `@dnd-kit/core` + `@dnd-kit/sortable` (with accessible keyboard up/down controls)
- **Animations**: Framer Motion (respects `prefers-reduced-motion`)
- **Icons**: Lucide React
- **LLM Integration**: Streaming Anthropic Messages API client (`lib/llm.ts`) with local simulated fallback

---

## 📋 Environment Variables

Create a `.env.local` file in the project root based on `.env.example`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Owner Authentication (Only this email can access /admin)
OWNER_EMAIL=paulagnik9@gmail.com

# LLM Provider Configuration
ANTHROPIC_API_KEY=sk-ant-api03-...

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## 🗄️ Supabase Setup, Migrations & Database Seeding

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Under **Project Settings > API**, copy the `Project URL`, `anon public` key, and `service_role secret` key into your `.env.local`.

### 2. Run Database Migrations
Open the **SQL Editor** in your Supabase dashboard and run the SQL migration files located in `supabase/migrations/` in order:
1. `supabase/migrations/001_initial_schema.sql` (Creates tables: `profile`, `projects`, `skill_groups`, `skills`, `experience`, `education`, `achievements`, `resumes`)
2. `supabase/migrations/002_storage_setup.sql` (Creates `images` and `resume` storage buckets with 5 MB file size limits and security policies)
3. `supabase/migrations/003_rls_policies.sql` (Enables Row-Level Security on all tables and restricts write operations to the owner email)

### 3. Disable Public Sign-ups & Create Owner User
1. In your Supabase dashboard, navigate to **Authentication > Providers > Email**.
2. **Turn OFF "Enable Signups"** (disables public registration).
3. Navigate to **Authentication > Users** and click **Add User > Create User**.
4. Enter the owner email: `paulagnik9@gmail.com` and set a secure password.
5. Click **Auto Confirm User** so no verification email is required.

### 4. Run the Seed Script
Populate your database with Agnik's verified projects, coursework, skills, and background:

```bash
npm run seed
```

---

## 💻 Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.
4. Access the owner admin panel at [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

---

## 🛡️ Admin Panel Guide (`/admin`)

The admin panel is protected by middleware and server verification:
- **Dashboard (`/admin`)**: Real-time statistics across all portfolio sections.
- **Projects (`/admin/projects`)**: Create, edit, and delete projects. Drag-and-drop to reorder, toggle draft/published status, set featured badge, upload images, and preview cards live as you type.
- **Skills (`/admin/skills`)**: Group badges by category (Languages, Frontend, Backend, ML, Tools, CS Fundamentals) with reordering.
- **Experience (`/admin/experience`)**: Add and edit work experience and internship timelines.
- **Education (`/admin/education`)**: Update university details, degrees, and coursework lists.
- **Achievements (`/admin/achievements`)**: Manage Google Cloud, Cisco certifications, and hackathon/event leadership milestones.
- **AI Chatbot (`/admin/chatbot`)**: Toggle the AI assistant online/offline and edit the custom notes/career goals prompt injection.
- **Resume (`/admin/resume`)**: Upload new PDF resumes up to 5 MB. The public "Resume" button updates immediately.
- **Settings (`/admin/settings`)**: Change owner account password and inspect security posture.

---

## 🚢 Deploying to Vercel

1. Push your code to a GitHub repository:
   ```bash
   git add .
   git commit -m "feat: complete portfolio with admin panel and ai chatbot"
   git push origin main
   ```
2. Log into [Vercel](https://vercel.com) and click **Add New Project > Import Git Repository**.
3. In **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OWNER_EMAIL`
   - `ANTHROPIC_API_KEY`
   - `NEXT_PUBLIC_SITE_URL` (set to your custom domain or Vercel production URL)
4. Click **Deploy**.

---

## 📌 Production TODO Checklist

- [ ] **Custom Domain**: Connect your domain (e.g. `agnikpaul.dev`) in Vercel project settings.
- [ ] **Live Project URLs**: Replace placeholder demo/GitHub links in `seed/seed.ts` or through `/admin/projects`.
- [ ] **Project Screenshots**: Replace generated placeholder PNGs in `public/projects/` with real application screenshots using the Admin Image Uploader.
- [ ] **Resume PDF**: Upload your latest official resume PDF through `/admin/resume`.
- [ ] **Production Email Provider**: Connect [Resend](https://resend.com) or Nodemailer in `app/api/contact/route.ts` to forward contact inquiries directly to your inbox.
- [ ] **Redis Rate Limiting**: For distributed serverless scaling, swap the in-memory rate limiter in `lib/rateLimit.ts` with [Upstash Redis](https://upstash.com).
