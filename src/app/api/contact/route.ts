// app/api/contact/route.ts
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { Redis } from "@upstash/redis";

// ── Redis client for manual rate limiting ─────────────────────────────────
const redis = Redis.fromEnv();

// ── HTML escape helper ─────────────────────────────────────────────────────
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

// ── Types ──────────────────────────────────────────────────────────────────
interface ContactBody {
  name:           string;
  email:          string;
  subject:        string;
  message:        string;
  turnstileToken: string;
}

// ── Turnstile verification ─────────────────────────────────────────────────
async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret:   process.env.TURNSTILE_SECRET_KEY,
      response: token,
      ...(ip ? { remoteip: ip } : {}),
    }),
  });
  const data = await res.json();
  return data.success === true;
}

// ── Nodemailer transporter via Zoho SMTP ───────────────────────────────────
const transporter = nodemailer.createTransport({
  host:   "smtp.zoho.eu",
  port:   465,
  secure: true,
  auth: {
    user: process.env.ZOHO_USER,
    pass: process.env.ZOHO_PASS,
  },
});

// ── POST /api/contact ──────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {

    // ── Rate limit check (manual INCR — no Lua scripts) ───────────
    const ip = req.headers.get("cf-connecting-ip") ??
               req.headers.get("x-forwarded-for") ??
               "anonymous";
    try {
      const key   = `contact_rl:${ip}`;
      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, 3600);
      if (count > 5) {
        return NextResponse.json(
          { error: "Too many requests. Please try again later." },
          { status: 429 }
        );
      }
    } catch (rateLimitError) {
      console.error("[Contact] Rate limit check failed:", rateLimitError);
      // Allow through if Redis is unavailable
    }

    // ── Parse body ─────────────────────────────────────────────────
    const body: ContactBody = await req.json();
    const { name, email, subject, message, turnstileToken } = body;

    // ── Basic validation ───────────────────────────────────────────
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    // ── Length limits ──────────────────────────────────────────────
    if (name.trim().length > 100) {
      return NextResponse.json({ error: "Name must be under 100 characters." }, { status: 400 });
    }
    if (email.trim().length > 254) {
      return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
    }
    if (subject && subject.trim().length > 150) {
      return NextResponse.json({ error: "Subject must be under 150 characters." }, { status: 400 });
    }
    if (message.trim().length > 5000) {
      return NextResponse.json({ error: "Message must be under 5,000 characters." }, { status: 400 });
    }

    // ── Email format validation ────────────────────────────────────
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    // ── CRLF injection prevention ──────────────────────────────────
    if (/[\r\n]/.test(subject ?? "")) {
      return NextResponse.json({ error: "Invalid subject." }, { status: 400 });
    }
    if (/[\r\n]/.test(email)) {
      return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
    }

    // ── Turnstile verification ─────────────────────────────────────
    if (!turnstileToken) {
      return NextResponse.json({ error: "Missing security token." }, { status: 400 });
    }
    const isHuman = await verifyTurnstile(turnstileToken, ip);
    if (!isHuman) {
      return NextResponse.json({ error: "Security check failed. Please try again." }, { status: 403 });
    }

    // ── Send email via Zoho SMTP ───────────────────────────────────
    await transporter.sendMail({
      from:    `"NotifyDrivers Contact" <${process.env.ZOHO_USER}>`,
      to:      process.env.ZOHO_USER,
      replyTo: email,
      subject: `[Contact Form] ${subject} — from ${name}`,
      text: `
Name:    ${name}
Email:   ${email}
Subject: ${subject}

Message:
${message}
      `.trim(),
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;border:1px solid #e5e7eb;border-radius:12px;">
          <h2 style="color:#4948d1;margin-bottom:4px;">New Contact Form Message</h2>
          <p style="color:#6b7280;font-size:13px;margin-top:0;">Submitted via notifydrivers.co.uk</p>
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;" />
          <table style="width:100%;font-size:14px;border-collapse:collapse;">
            <tr><td style="padding:6px 0;color:#6b7280;width:80px;">Name</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(name)}</td></tr>
            <tr><td style="padding:6px 0;color:#6b7280;">Email</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#4948d1;">${escapeHtml(email)}</a></td></tr>
            <tr><td style="padding:6px 0;color:#6b7280;">Subject</td><td style="padding:6px 0;">${escapeHtml(subject ?? "")}</td></tr>
          </table>
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;" />
          <p style="font-size:14px;color:#374151;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("[/api/contact]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
