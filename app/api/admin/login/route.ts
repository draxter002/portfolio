import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Please provide both email and password." },
        { status: 400 }
      );
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const ownerEmail = (process.env.OWNER_EMAIL || "paulagnik9@gmail.com").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

    // 1. First, check master password fallback (works for both local dev and production owner login)
    if (trimmedEmail === ownerEmail && password === adminPassword) {
      const response = NextResponse.json({
        success: true,
        message: "Authentication successful.",
      });

      // Set auth cookies for session persistence
      const cookieOptions = {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        maxAge: 60 * 60 * 24 * 7, // 7 days
      };

      response.cookies.set("portfolio_admin_session", "true", cookieOptions);
      response.cookies.set("portfolio_dev_session", "true", cookieOptions);

      return response;
    }

    // 2. If Supabase is configured with a real project, try Supabase Auth
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes("placeholder")) {
      try {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password: String(password),
        });

        if (!error && data.user) {
          if (data.user.email?.toLowerCase() !== ownerEmail) {
            await supabase.auth.signOut();
            return NextResponse.json(
              { success: false, error: "Access denied. Only the site owner may access this panel." },
              { status: 403 }
            );
          }

          const response = NextResponse.json({
            success: true,
            message: "Authentication successful via Supabase.",
          });

          const cookieOptions = {
            path: "/",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax" as const,
            maxAge: 60 * 60 * 24 * 7,
          };

          response.cookies.set("portfolio_admin_session", "true", cookieOptions);
          return response;
        }
      } catch (sbError) {
        console.warn("Supabase auth attempted but failed:", sbError);
      }
    }

    return NextResponse.json(
      { success: false, error: "Invalid email or password. Please check your credentials." },
      { status: 401 }
    );
  } catch (error) {
    console.error("Admin login API error:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred during authentication." },
      { status: 500 }
    );
  }
}

