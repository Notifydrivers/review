"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { sendContactMessage } from "@/lib/contact.service";

// ─────────────────────────────────────────────────────────────────
// FAQ Data
// ─────────────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    question: "Does the scanner need an app?",
    answer:
      "No. The scanner simply points their phone camera at the QR sticker. It opens a mobile web page — no app download, no account creation, no signup required.",
  },
  {
    question: "Is my phone number or identity exposed?",
    answer:
      "Never. The QR maps to an encrypted token, not to any personal data. The scanner's identity is never stored. Communication is fully anonymous both ways.",
  },
  {
    question: "What happens in an emergency?",
    answer:
      "AI classifies the scan urgency in real time. Emergencies trigger all notification channels simultaneously — WhatsApp, SMS, push, and location data — ensuring the driver is reached as fast as possible.",
  },
  {
    question: "Can drivers reply to notifications?",
    answer:
      "Yes. AI generates three smart reply options based on the message context. The driver taps one, and the scanner is informed that help is on the way.",
  },
  {
    question: "Is this available outside the UK?",
    answer:
      "NotifyDrivers is launching in the UK first. The product is built around UK roads, UK parking laws, and UK communication norms. International expansion will follow.",
  },
  {
    question: "What does the AI actually do?",
    answer:
      "AI handles six tasks in a single pass: rewrites messages to remove aggression, detects and translates languages, applies tone preferences, filters abuse, classifies emergency severity, and generates smart replies for the driver.",
  },
  {
    question: "Is Photo-to-Message AI available now?",
    answer:
      "Photo-to-Message AI and the AI Parking Legal Assistant are Phase 2 features, coming soon after the core platform launches. Join the waitlist to be notified when they go live.",
  },
];

// ─────────────────────────────────────────────────────────────────
// FAQ Accordion Item
// ─────────────────────────────────────────────────────────────────
function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <button
      type="button"
      className="faq-item bg-surface-container-lowest w-full text-left..."
      onClick={() => setOpen((prev) => !prev)}
    >
      <div className="flex justify-between items-center py-5">
        <h4 className="font-bold text-on-surface pr-4">{question}</h4>
        <span
          className="material-symbols-outlined text-on-surface-variant transition-transform duration-300"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          expand_more
        </span>
      </div>
      <div
        className="overflow-hidden transition-all duration-350"
        style={{ maxHeight: open ? "1000px" : "0px" }}
      >
        <p className="text-on-surface-variant text-sm leading-relaxed pb-5">
          {answer}
        </p>
      </div>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────
// Subject options
// ─────────────────────────────────────────────────────────────────
const SUBJECT_OPTIONS = [
  "General enquiry",
  "Early access / Waitlist",
  "Partnership opportunity",
  "Fleet / B2B enquiry",
  "Press / Media",
  "Technical question",
];

// ─────────────────────────────────────────────────────────────────
// Contact Page Component
// ─────────────────────────────────────────────────────────────────
export default function PageContent() {
  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  // ── Turnstile ──
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const handleSubmit = async () => {
    setError("");

    if (!name.trim()) { setError("Please enter your name."); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) { setError("Please enter a valid email."); return; }
    if (!message.trim()) { setError("Please enter a message."); return; }

    // ── Guard: Turnstile must be verified ──
    if (!turnstileToken) {
      setError("Please complete the security check.");
      return;
    }

    setIsSending(true);
    try {
      const result = await sendContactMessage({ name, email, subject, message, turnstileToken });

      if (!result.success) {
        throw new Error(result.error || "Failed to send");
      }

      setSent(true);
      // Reset form
      setName("");
      setEmail("");
      setSubject(SUBJECT_OPTIONS[0]);
      setMessage("");
      setTurnstileToken(null);
    } catch (err) {
      console.error(err);
      setError("Unable to send message. Please try again later.");
      // Reset Turnstile widget so user can try again
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {/* ── Breadcrumb ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-all font-medium"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Back to Home
        </Link>
      </div>

      {/* ── Hero ── */}
      <section className="pt-12 pb-16 md:pt-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">
            Contact Us
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-[-0.04em] leading-[0.95] mb-6 max-w-3xl">
            Get in{" "}
            <span className="bg-gradient-to-r from-[#4948d1] to-[#923492] bg-clip-text text-transparent">
              touch.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-on-surface-variant leading-relaxed max-w-2xl font-medium opacity-90">
            Have a question, want to partner, or interested in early access?
            We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      {/* ── Company Details + Form ── */}
      <section className="py-16 md:py-24 bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">

            {/* Left: Company Details */}
            <div className="space-y-6">
              <h2 className="text-3xl font-extrabold tracking-tight mb-8">
                Company Details
              </h2>

              {/* Email Card */}
              <div className="p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm flex items-start gap-5">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">mail</span>
                </div>
                <div>
                  <h4 className="font-bold mb-1">Email</h4>
                  <a
                    href="mailto:contact@notifydrivers.co.uk"
                    className="text-primary font-semibold text-sm hover:underline"
                  >
                    contact@notifydrivers.co.uk
                  </a>
                  <p className="text-on-surface-variant text-xs mt-1">
                    General enquiries, partnerships, press
                  </p>
                </div>
              </div>

             

              {/* Location Card */}
              <div className="p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm flex items-start gap-5">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">location_on</span>
                </div>
                <div>
                  <h4 className="font-bold mb-1">Location</h4>
                  <p className="text-on-surface-variant text-sm">
                    United Kingdom
                  </p>
                  <p className="text-on-surface-variant text-xs mt-1">
                    NotifyDrivers Ltd — Registered in England &amp; Wales
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Contact Form */}
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight mb-8">
                Send Us a Message
              </h2>
              <div className="p-8 md:p-10 bg-surface-container-lowest rounded-[2rem] border border-outline-variant/10 shadow-sm">
                {sent ? (
                  <div className="text-center py-12">
                    <span className="material-symbols-outlined text-5xl text-primary mb-4 block">
                      check_circle
                    </span>
                    <h3 className="text-xl font-bold mb-2">Message Sent!</h3>
                    <p className="text-on-surface-variant text-sm">
                      We typically respond within 24 hours.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-xs font-label font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                        Your Name
                      </label>
                      <input
                        type="text"
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/20 bg-surface text-on-surface text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-label font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="you@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/20 bg-surface text-on-surface text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                      />
                    </div>

                    {/* Subject */}
                    <div>
                      <label className="block text-xs font-label font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                        Subject
                      </label>
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/20 bg-surface text-on-surface text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                      >
                        {SUBJECT_OPTIONS.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="block text-xs font-label font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Tell us what's on your mind..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl border border-outline-variant/20 bg-surface text-on-surface text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all resize-none outline-none"
                      />
                    </div>

                    {/* ── Cloudflare Turnstile ── */}
                    <div className="flex justify-center">
                      <Turnstile
                        ref={turnstileRef}
                        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                        onSuccess={(token) => setTurnstileToken(token)}
                        onExpire={() => setTurnstileToken(null)}
                        onError={() => {
                          setTurnstileToken(null);
                          setError("Security check failed. Please refresh and try again.");
                        }}
                      />
                    </div>

                    {/* Error */}
                    {error && (
                      <div className="text-sm text-red-600 font-medium text-center">
                        {error}
                      </div>
                    )}

                    {/* Submit */}
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={isSending || !turnstileToken}
                      className="w-full bg-gradient-to-r from-[#4948d1] to-[#923492] text-white py-4 rounded-full text-base font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isSending ? "Sending..." : "Send Message"}
                    </button>

                    <p className="text-[11px] text-on-surface-variant text-center">
                      We typically respond within 24 hours.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section className="py-20 md:py-28" id="faq">
        <div className="max-w-3xl mx-auto px-6 md:px-8">
          <div className="text-center mb-16">
            <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">
              FAQ
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
              Common questions.
            </h2>
            <p className="text-on-surface-variant text-lg opacity-80">
              Everything you need to know about NotifyDrivers.
            </p>
          </div>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <FaqItem
                key={item.question}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
