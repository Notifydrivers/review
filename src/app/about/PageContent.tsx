"use client";

import Link from "next/link";
// ─────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────
const WHY_NOW_ITEMS = [
  {
    icon: "smartphone",
    color: "text-primary",
    title: "QR Is Universal",
    description:
      "Post-COVID, every phone camera scans QR codes natively. No app download friction. The behaviour is already trained.",
  },
  {
    icon: "auto_awesome",
    color: "text-tertiary",
    title: "AI Is Production-Ready",
    description:
      "AI technology now enables real-time tone rewriting, translation, classification, and reply generation — at production quality and viable cost.",
  },
  {
    icon: "trending_up",
    color: "text-emergency",
    title: "Urban Disruption Growing",
    description:
      "UK parking complaints are at record highs. Councils spend millions on enforcement. Communities need a better tool.",
  },
];

const TEAM_MEMBERS = [
  {
    icon: "lightbulb",
    role: "Chief Executive Officer",
    quote:
      "I believe AI should make everyday interactions calmer, not louder. NotifyDrivers exists because no one should have to knock on a stranger's door to resolve a parking issue.",
  },
  {
    icon: "code",
    role: "Chief Technology Officer",
    quote:
      "The best technology disappears into the experience. I'm building a platform where the AI does the hard work and the user just sees a result — fast, private, and reliable.",
  },
  {
    icon: "balance",
    role: "Chief Operating Officer",
    quote:
      "Trust is built through policy, not promises. My focus is making sure every part of this platform is legally sound, privacy-first, and genuinely safe for the communities it serves.",
  },
];

const PLATFORM_FEATURES = [
  { icon: "psychology", color: "text-primary", title: "AI Moderation" },
  { icon: "emergency", color: "text-emergency", title: "Emergency Triage" },
  { icon: "translate", color: "text-tertiary", title: "Multilingual" },
  { icon: "quickreply", color: "text-safe", title: "Two-Way Comms" },
  { icon: "lock", color: "text-primary", title: "Privacy Architecture" },
  { icon: "photo_camera", color: "text-urgent", title: "Vision AI (Coming)" },
];

// ─────────────────────────────────────────────────────────────────
// Gradient helpers (replacing .luminous-gradient and .text-gradient)
// ─────────────────────────────────────────────────────────────────
const gradientBg = "bg-gradient-to-br from-[#4948d1] to-[#923492]";
const gradientText =
  "bg-gradient-to-r from-[#4948d1] to-[#923492] bg-clip-text text-transparent";

// ─────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────
export default function PageContent() {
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
      <section className="pt-10 pb-14 md:pt-12 md:pb-20 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[160px]" />
        </div>
        <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
          <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">
            About NotifyDrivers
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-[-0.04em] leading-[0.95] mb-6 max-w-3xl">
            Building the UK&apos;s most trusted{" "}
            <span className={gradientText}>vehicle safety network.</span>
          </h1>
          <p className="text-lg md:text-xl text-on-surface-variant leading-relaxed max-w-2xl font-medium opacity-90">
            We&apos;re on a mission to improve road safety, reduce urban
            disruption, and empower communities through anonymous, AI-powered
            communication.
          </p>
        </div>
      </section>

      {/* ── Vision & Mission ── */}
      <section className="py-14 md:py-20 bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16">
            {/* Vision */}
            <div>
              <div
                className={`w-14 h-14 rounded-2xl ${gradientBg} flex items-center justify-center mb-6 shadow-lg shadow-primary/20`}
              >
                <span className="material-symbols-outlined text-white text-2xl">
                  visibility
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-4">
                Our Vision
              </h2>
              <p className="text-on-surface-variant text-base md:text-lg leading-relaxed">
                To become the UK&apos;s most trusted vehicle safety
                communication network — a world where any vehicle can be reached
                anonymously, any situation can be de-escalated by AI, and no
                emergency goes unnoticed because there was no way to contact the
                driver.
              </p>
            </div>

            {/* Mission */}
            <div>
              <div
                className={`w-14 h-14 rounded-2xl ${gradientBg} flex items-center justify-center mb-6 shadow-lg shadow-primary/20`}
              >
                <span className="material-symbols-outlined text-white text-2xl">
                  rocket_launch
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-4">
                Our Mission
              </h2>
              <p className="text-on-surface-variant text-base md:text-lg leading-relaxed">
                To build an AI-powered communication layer that sits between
                every vehicle and the community around it — handling everything
                from a polite parking nudge to an urgent emergency alert, with
                privacy, speed, and de-escalation at the core.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why Now ── */}
      <section className="py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-12">
            <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-3">
              Why Now
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
              The timing is right.
            </h2>
            <p className="text-on-surface-variant text-base md:text-lg max-w-2xl mx-auto opacity-80">
              Several forces have converged to make this the perfect moment to
              build NotifyDrivers.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {WHY_NOW_ITEMS.map((item) => (
              <div
                key={item.title}
                className="p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm"
              >
                <span
                  className={`material-symbols-outlined text-2xl ${item.color} mb-4 block`}
                >
                  {item.icon}
                </span>
                <h3 className="text-base font-bold mb-2">{item.title}</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed opacity-80">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Founding Team (Dark Section) ── */}
      <section className="py-14 md:py-20 bg-on-background text-white rounded-[2rem] md:rounded-[3rem] mx-2 md:mx-4 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-8 relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[120px]" />
          <div className="relative z-10">
            <div className="text-center mb-12">
              <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-[#c1c1ff] mb-3">
                Founding Team
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
                Three founders. One mission.
              </h2>
              <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
                UK-based, self-funded, and building the platform from first
                principles. Complementary skills across engineering, strategy,
                and policy.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.role}
                  className="p-7 bg-white/[0.03] border border-white/10 rounded-[2rem] text-center hover:bg-white/[0.06] transition-all"
                >
                  <div
                    className={`w-20 h-20 rounded-full ${gradientBg} flex items-center justify-center mx-auto mb-5 shadow-lg shadow-primary/20`}
                  >
                    <span className="material-symbols-outlined text-white text-3xl">
                      {member.icon}
                    </span>
                  </div>
                  <p className="text-[10px] font-label font-black text-[#c1c1ff] uppercase tracking-[0.15em] mb-3">
                    {member.role}
                  </p>
                  <p className="text-slate-400 text-sm leading-relaxed italic">
                    &ldquo;{member.quote}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── What Makes Us Different ── */}
      <section className="py-14 md:py-20">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <div className="text-center mb-10">
            <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-3">
              What Makes Us Different
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
              Not a sticker company. A platform company.
            </h2>
            <p className="text-on-surface-variant text-base max-w-2xl mx-auto opacity-80">
              The QR sticker is the entry point. The AI communication layer is
              the product.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {PLATFORM_FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-sm text-center"
              >
                <span
                  className={`material-symbols-outlined text-2xl ${feature.color} mb-2 block`}
                >
                  {feature.icon}
                </span>
                <h3 className="text-sm font-bold">{feature.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="py-12 bg-surface-container-low">
        <div className="max-w-4xl mx-auto px-6 md:px-8 text-center">
          <h3 className="text-2xl md:text-3xl font-extrabold mb-3">
            Want to learn more?
          </h3>
          <p className="text-on-surface-variant text-base md:text-lg mb-6">
            Explore the product in detail or get in touch with our team.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/product"
              className={`${gradientBg} text-white px-8 py-3.5 rounded-full text-sm font-bold shadow-xl shadow-primary/20 hover:shadow-2xl hover:-translate-y-1 transition-all`}
            >
              Explore the Product
            </Link>
            <Link
              href="/contact"
              className="px-8 py-3.5 rounded-full text-sm font-bold border border-outline-variant/30 hover:bg-white hover:border-primary/20 hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
