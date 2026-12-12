import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://agnikpaul.dev"),
  title: {
    default: "Agnik Paul | Software Engineer & BTech CSE Student",
    template: "%s | Agnik Paul",
  },
  description:
    "Portfolio of Agnik Paul, BTech CSE student at JIIT Noida (2023–2027) building full-stack web applications and ML-powered products. Open to software engineering roles and internships.",
  keywords: [
    "Agnik Paul",
    "Software Engineer",
    "BTech CSE",
    "JIIT Noida",
    "Next.js",
    "React",
    "TypeScript",
    "Supabase",
    "Machine Learning",
    "Full-Stack Developer",
    "LeetRevision",
    "MediAssist",
  ],
  authors: [{ name: "Agnik Paul", url: "https://github.com/draxter002" }],
  creator: "Agnik Paul",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Agnik Paul | Software Engineer & BTech CSE Student",
    description:
      "BTech CSE student at JIIT Noida (2023–2027) building full-stack web applications and ML-powered products.",
    siteName: "Agnik Paul Portfolio",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Agnik Paul - Software Engineer & BTech CSE Student Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Agnik Paul | Software Engineer & BTech CSE Student",
    description:
      "BTech CSE student at JIIT Noida (2023–2027) building full-stack web applications and ML-powered products.",
    creator: "@PaulAgnik",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090d16" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = saved === "dark" || (saved !== "light" && prefersDark);
    var root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#f8fafc] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-blue-500 selection:text-white">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
