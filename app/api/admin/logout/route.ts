import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true, message: "Signed out successfully." });

  response.cookies.set("portfolio_admin_session", "", {
    path: "/",
    maxAge: 0,
  });
  response.cookies.set("portfolio_dev_session", "", {
    path: "/",
    maxAge: 0,
  });

  return response;
}

