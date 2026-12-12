import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

// Admin routes are auth-gated (cookie-based) and cannot be statically prerendered.
// This opts the entire /admin subtree out of Next.js 16 static shell validation.
export const instant = false;

export const metadata: Metadata = {
  title: "Admin Panel | Agnik Paul Portfolio",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  // If on login page or unauthenticated, let child page handle (or middleware will redirect)
  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-[#070b13] text-slate-900 dark:text-slate-100">
      <AdminHeader userEmail={user.email || "paulagnik9@gmail.com"} />

      <div className="flex-1 flex flex-col md:flex-row">
        <AdminSidebar />
        <main className="flex-1 p-6 sm:p-8 max-w-6xl w-full mx-auto focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
