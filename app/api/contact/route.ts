import { NextRequest, NextResponse } from "next/server";
import { contactFormSchema } from "@/lib/validators";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 1. Validate payload using zod schema
    const validationResult = contactFormSchema.safeParse(body);

    if (!validationResult.success) {
      const formattedErrors = validationResult.error.flatten().fieldErrors;
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed. Please check your inputs.",
          errors: formattedErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, message } = validationResult.data;
    const ownerEmail = process.env.OWNER_EMAIL || "paulagnik9@gmail.com";
    const resendApiKey = process.env.RESEND_API_KEY;
    const hasResendKey = Boolean(
      resendApiKey && !resendApiKey.includes("placeholder") && !resendApiKey.includes("your-")
    );

    if (!hasResendKey) {
      console.log(
        `[Contact Form Submission - Console Fallback] From ${name} (${email}): ${message.slice(0, 80)}...`
      );
      return NextResponse.json(
        {
          success: true,
          message: "Thank you for reaching out! Your message has been received.",
        },
        { status: 200 }
      );
    }

    const fromAddress =
      process.env.RESEND_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [ownerEmail],
        reply_to: email,
        subject: `New Portfolio Message from ${name}`,
        text: `From: ${name} <${email}>\n\nMessage:\n${message}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="margin: 0 0 16px; color: #0f172a;">New Portfolio Contact Message</h2>
            <p style="margin: 0 0 8px; color: #334155;"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="margin: 0 0 16px; color: #334155;"><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
            <div style="padding: 16px; background: #f8fafc; border-radius: 8px; color: #1e293b; white-space: pre-wrap;">${escapeHtml(message)}</div>
          </div>
        `,
      }),
    });

    if (!resendResponse.ok) {
      const errBody = await resendResponse.text().catch(() => "");
      console.error("Resend email delivery error:", resendResponse.status, errBody);
      return NextResponse.json(
        {
          success: false,
          message: `Unable to deliver email right now. Please email directly at ${ownerEmail}.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for reaching out! Your message has been sent.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error processing contact form:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred. Please try again later or email directly.",
      },
      { status: 500 }
    );
  }
}
