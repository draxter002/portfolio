import { cookies } from "next/headers";
import { type User } from "@supabase/supabase-js";
import { createClient } from "./supabase/server";

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  if (
    cookieStore.get("portfolio_admin_session")?.value === "true" ||
    cookieStore.get("portfolio_dev_session")?.value === "true"
  ) {
    return {
      id: "owner-admin-id",
      email: process.env.OWNER_EMAIL || "paulagnik9@gmail.com",
      app_metadata: {},
      user_metadata: { name: "Agnik Paul" },
      aud: "authenticated",
      created_at: "2025-01-01T00:00:00.000Z",
    } as unknown as User;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function verifyOwnerSession() {
  const user = await getCurrentUser();
  const ownerEmail = process.env.OWNER_EMAIL || "paulagnik9@gmail.com";

  if (!user || user.email?.toLowerCase() !== ownerEmail.toLowerCase()) {
    return {
      authenticated: false,
      isOwner: false,
      user: null,
    };
  }

  return {
    authenticated: true,
    isOwner: true,
    user,
  };
}

export async function requireOwner() {
  const auth = await verifyOwnerSession();
  if (!auth.authenticated || !auth.isOwner) {
    throw new Error("Unauthorized: Owner access required.");
  }
  return auth.user;
}
