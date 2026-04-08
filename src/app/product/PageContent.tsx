"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

// ─────────────────────────────────────────────────────────────────
// Gradient helpers
// ─────────────────────────────────────────────────────────────────
const gradientBg = "bg-gradient-to-br from-[#4948d1] to-[#923492]";
const gradientText =
  "bg-gradient-to-r from-[#4948d1] to-[#923492] bg-clip-text text-transparent";

// ─────────────────────────────────────────────────────────────────
// Data: How It Works
// ─────────────────────────────────────────────────────────────────
const HOW_IT_WORKS = [
  { step: "01", icon: "qr_code_2", iconBg: "bg-primary/10", iconColor: "text-primary", title: "Sticker on Vehicle", desc: "Driver registers and receives a weatherproof QR sticker. Placed discreetly in seconds. One unique encrypted link per vehicle — no personal data embedded." },
  { step: "02", icon: "qr_code_scanner", iconBg: "bg-tertiary/10", iconColor: "text-tertiary", title: "Scanner Spots It", desc: "Anyone who needs to reach the driver points their native phone camera at the sticker. No app. No account. No friction. A web page opens instantly on any smartphone." },
  { step: "03", icon: "touch_app", iconBg: "bg-primary/10", iconColor: "text-primary", title: "Select or Describe", desc: "A simple web page opens. Pick from preset reasons, type a message, or take a photo. AI handles the rest — tone, language, urgency classification." },
  { step: "04", icon: "psychology", iconBg: "bg-tertiary/10", iconColor: "text-tertiary", title: "AI Rewrites & Routes", desc: "In a single pass: AI removes aggression, translates if needed, adjusts tone, filters abuse, classifies urgency, and generates smart driver replies — all in under 800ms." },
  { step: "05", icon: "notifications_active", iconBg: "bg-safe/10", iconColor: "text-safe", title: "Driver Gets Notified", desc: "Instant alert via WhatsApp, SMS, and push — all simultaneously. Emergencies escalate every channel at once." },
  { step: "06", icon: "reply", iconBg: "bg-primary/10", iconColor: "text-primary", title: "One-Tap Reply", desc: "AI generates three context-aware replies — \"On my way\", \"Moving it now\", \"Be there in 10\". Driver taps once. Scanner is reassured. Issue resolved." },
];

// ─────────────────────────────────────────────────────────────────
// Data: AI Pipeline Features
// ─────────────────────────────────────────────────────────────────
const PIPELINE_FEATURES = [
  { icon: "cleaning_services", iconBg: "bg-primary/10", iconColor: "text-primary", title: "Aggression Removal", desc: "Hostile language rewritten into calm, clear phrasing. The intent is preserved — the conflict is removed." },
  { icon: "translate", iconBg: "bg-tertiary/10", iconColor: "text-tertiary", title: "Auto-Translation", desc: "Detects the scanner's language and delivers the message in the driver's preferred language automatically." },
  { icon: "tune", iconBg: "bg-urgent/10", iconColor: "text-urgent", title: "Tone Calibration", desc: "Applies the driver's preferred communication style — polite, direct, or formal — to every message." },
  { icon: "emergency", iconBg: "bg-emergency/10", iconColor: "text-emergency", title: "Urgency Classification", desc: "Every scan classified as Routine, Urgent, or Emergency — the right channels are fired automatically." },
  { icon: "block", iconBg: "bg-safe/10", iconColor: "text-safe", title: "Abuse Filtering", desc: "Threats, slurs, and harassment are blocked entirely — the driver is never exposed to harmful content." },
  { icon: "quickreply", iconBg: "bg-primary/10", iconColor: "text-primary", title: "Smart Reply Generation", desc: "Three context-appropriate one-tap replies generated for the driver — response takes under 3 seconds." },
];

// ─────────────────────────────────────────────────────────────────
// Data: Emergency Tiers
// ─────────────────────────────────────────────────────────────────
const EMERGENCY_TIERS = [
  {
    icon: "mail", color: "safe", title: "Routine",
    desc: "Standard parking notification — lights on, double parked, blocking access",
    checks: ["WhatsApp message", "AI-softened tone", "3 smart reply options"],
  },
  {
    icon: "bolt", color: "urgent", title: "Urgent",
    desc: "Time-sensitive — blocked ambulance, fire exit obstruction, road hazard",
    checks: ["Priority push + SMS", "Escalated tone flag", "Repeat alert if no reply"],
  },
  {
    icon: "emergency", color: "emergency", title: "Emergency",
    desc: "Car safety — collision involving the vehicle",
    checks: ["All channels simultaneously", "Persistent until acknowledged"],
    pulse: true,
  },
];

// ─────────────────────────────────────────────────────────────────
// Data: Use Cases
// ─────────────────────────────────────────────────────────────────
const USE_CASES = [
  {
    icon: "local_parking", color: "safe", label: "Parking Alert",
    title: "Resolve without confrontation",
    desc: "Blocked driveway, double-parked, lights left on. Anonymous nudge. AI-softened tone. One-tap resolution — under a minute.",
    tags: ["Blocked driveway", "Double parked", "Lights left on", "Hazard warning"],
  },
  {
    icon: "emergency", color: "emergency", label: "Emergency Alert",
    title: "When minutes matter, AI escalates",
    desc: "Collision, dangerous breakdown, blocked ambulance. AI detects urgency and fires every channel simultaneously.",
    tags: ["Accident scene", "Blocked ambulance", "Dangerous breakdown"],
  },
];

// ─────────────────────────────────────────────────────────────────
// Data: AI Demo Scenarios
// ─────────────────────────────────────────────────────────────────
type TagColor = "emergency" | "urgent" | "safe" | "primary" | "tertiary";
type Tag = { t: string; c: TagColor };
type Urgency = { bg: string; tc: string; icon: string; label: string; desc: string; badge: string };
type Scenario = {
  before: string; detect: Tag[]; steps: string[]; after: string;
  actions: Tag[]; replies: string[]; urgency: Urgency;
};

const SCENARIOS: Scenario[] = [
  {
    before: "WHY IS YOUR CAR BLOCKING MY DRIVEWAY AGAIN?! Move it NOW or I'm calling the council and getting it TOWED. This is the third time this week!!!",
    detect: [{ t: "Aggressive tone", c: "emergency" }, { t: "All-caps detected", c: "emergency" }, { t: "Threatening language", c: "urgent" }],
    steps: ["Detecting tone…", "Removing aggression…"],
    after: "Hi, your vehicle appears to be blocking my driveway. This has happened a few times recently — could you move it when you get a chance? Thank you.",
    actions: [{ t: "✓ Aggression removed", c: "safe" }, { t: "✓ Tone softened", c: "primary" }, { t: "✓ Intent preserved", c: "primary" }],
    replies: ["Moving it right now!", "Be there in 5 mins", "Sorry — on my way"],
    urgency: { bg: "bg-safe/5 border-safe/20", tc: "text-safe", icon: "mail", label: "Routine", desc: "Sent via WhatsApp with AI-softened tone", badge: "WhatsApp" },
  },
  {
    before: "EMERGENCY!! Your car has just been hit by a lorry on the A40 near Shepherd's Bush. The car is blocking traffic and fuel may be leaking.",
    detect: [{ t: "Emergency keywords", c: "emergency" }, { t: "Location detected", c: "urgent" }, { t: "Safety risk", c: "emergency" }],
    steps: ["Emergency detected…", "Activating all channels…"],
    after: "🚨 EMERGENCY: Your vehicle has been involved in an incident on the A40 near Shepherd's Bush. Fuel may be leaking. Please respond immediately.",
    actions: [{ t: "⚡ Emergency classified", c: "emergency" }, { t: "⚡ All channels fired", c: "emergency" }, { t: "⚡ Persistent until acknowledged", c: "urgent" }],
    replies: ["On my way now!", "Calling emergency services", "Please call 999"],
    urgency: { bg: "bg-emergency/5 border-emergency/20", tc: "text-emergency", icon: "emergency", label: "Emergency", desc: "All channels fired simultaneously — persistent until acknowledged", badge: "All channels" },
  },
  {
    before: "Votre voiture est garée devant mon entrée. Pourriez-vous la déplacer? Merci beaucoup.",
    detect: [{ t: "Language: French", c: "tertiary" }, { t: "Polite tone ✓", c: "safe" }, { t: "Translation needed", c: "primary" }],
    steps: ["Detecting language…", "Translating FR → EN…"],
    after: "Your car is parked in front of my entrance. Could you please move it? Thank you very much.",
    actions: [{ t: "✓ Translated FR → EN", c: "tertiary" }, { t: "✓ Polite tone kept", c: "safe" }, { t: "✓ Meaning intact", c: "primary" }],
    replies: ["I'll move it now!", "Be there in 2 minutes", "So sorry — coming now"],
    urgency: { bg: "bg-safe/5 border-safe/20", tc: "text-safe", icon: "mail", label: "Routine", desc: "Translated and sent via WhatsApp", badge: "WhatsApp" },
  },
  {
    before: "You absolute [expletive], blocking people's driveways with your piece of [expletive] car. You should be [expletive] banned from driving you [expletive].",
    detect: [{ t: "Abusive language", c: "emergency" }, { t: "Multiple expletives", c: "emergency" }, { t: "Personal attack", c: "emergency" }],
    steps: ["Abuse detected…", "Rewriting safely…"],
    after: "Hi, your vehicle is blocking a driveway and the person affected is quite frustrated. Could you please move it as soon as possible?",
    actions: [{ t: "🛡 Abuse blocked", c: "emergency" }, { t: "✓ Rewritten safely", c: "safe" }, { t: "✓ Core request kept", c: "primary" }],
    replies: ["Moving it right now", "So sorry — on my way!", "Be there in a minute"],
    urgency: { bg: "bg-safe/5 border-safe/20", tc: "text-safe", icon: "mail", label: "Routine", desc: "Abuse removed — sanitised version delivered via WhatsApp", badge: "WhatsApp" },
  },
];

const TAG_STYLES: Record<TagColor, string> = {
  emergency: "bg-red-500/8 text-red-900 border-red-500/20",
  urgent: "bg-amber-500/8 text-amber-900 border-amber-500/20",
  safe: "bg-green-500/8 text-green-900 border-green-500/20",
  primary: "bg-[#4948d1]/8 text-indigo-900 border-[#4948d1]/20",
  tertiary: "bg-purple-500/8 text-purple-900 border-purple-500/20",
};

// ─────────────────────────────────────────────────────────────────
// AI Moderator Demo Component
// ─────────────────────────────────────────────────────────────────
function AiModeratorDemo() {
  const [activeTab, setActiveTab] = useState(0);
  const [beforeText, setBeforeText] = useState("");
  const [afterText, setAfterText] = useState("");
  const [showBeforeCursor, setShowBeforeCursor] = useState(false);
  const [showAfterCursor, setShowAfterCursor] = useState(false);
  const [visibleDetectTags, setVisibleDetectTags] = useState<Tag[]>([]);
  const [visibleActionTags, setVisibleActionTags] = useState<Tag[]>([]);
  const [showProcessing, setShowProcessing] = useState(false);
  const [processingText, setProcessingText] = useState("Analysing…");
  const [showAfterHeader, setShowAfterHeader] = useState(false);
  const [showAfterBubble, setShowAfterBubble] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [visibleReplies, setVisibleReplies] = useState<boolean[]>([false, false, false]);
  const [showUrgency, setShowUrgency] = useState(false);

  const runningRef = useRef(true);
  const timersRef = useRef<NodeJS.Timeout[]>([]);
  const autoTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hoveredRef = useRef(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    if (autoTimerRef.current) { clearTimeout(autoTimerRef.current); autoTimerRef.current = null; }
  }, []);

  const resetState = useCallback(() => {
    setBeforeText(""); setAfterText("");
    setShowBeforeCursor(false); setShowAfterCursor(false);
    setVisibleDetectTags([]); setVisibleActionTags([]);
    setShowProcessing(false); setProcessingText("Analysing…");
    setShowAfterHeader(false); setShowAfterBubble(false);
    setShowReplies(false); setVisibleReplies([false, false, false]);
    setShowUrgency(false);
  }, []);

  const addTimer = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => { if (runningRef.current) fn(); }, ms);
    timersRef.current.push(t);
    return t;
  }, []);

  const runDemo = useCallback((scenarioIdx: number) => {
    runningRef.current = false;
    clearTimers();
    resetState();

    requestAnimationFrame(() => {
      runningRef.current = true;
      const s = SCENARIOS[scenarioIdx];
      let delay = 100;

      // 1. Type before text
      setShowBeforeCursor(true);
      for (let i = 1; i <= s.before.length; i++) {
        const text = s.before.slice(0, i);
        addTimer(() => setBeforeText(text), delay + i * 8);
      }
      delay += s.before.length * 8 + 50;
      addTimer(() => setShowBeforeCursor(false), delay);

      // 2. Detect tags
      s.detect.forEach((tag, i) => {
        addTimer(() => setVisibleDetectTags((prev) => [...prev, tag]), delay + i * 80);
      });
      delay += s.detect.length * 80 + 150;

      // 3. AI processing badge
      addTimer(() => setShowProcessing(true), delay);
      s.steps.forEach((step, i) => {
        addTimer(() => setProcessingText(step), delay + i * 180);
      });
      delay += s.steps.length * 180 + 50;
      addTimer(() => setShowProcessing(false), delay);

      // 4. After header + bubble + type
      addTimer(() => { setShowAfterHeader(true); setShowAfterBubble(true); setShowAfterCursor(true); }, delay);
      delay += 50;
      for (let i = 1; i <= s.after.length; i++) {
        const text = s.after.slice(0, i);
        addTimer(() => setAfterText(text), delay + i * 8);
      }
      delay += s.after.length * 8 + 50;
      addTimer(() => setShowAfterCursor(false), delay);

      // 5. Action tags
      s.actions.forEach((tag, i) => {
        addTimer(() => setVisibleActionTags((prev) => [...prev, tag]), delay + i * 80);
      });
      delay += s.actions.length * 80 + 500;

      // 6. Smart replies
      addTimer(() => setShowReplies(true), delay);
      s.replies.forEach((_, i) => {
        addTimer(() => setVisibleReplies((prev) => { const n = [...prev]; n[i] = true; return n; }), delay + i * 100);
      });
      delay += s.replies.length * 100 + 250;

      // 7. Urgency bar
      addTimer(() => setShowUrgency(true), delay);
      delay += 3000;

      // 8. Auto-advance
      addTimer(() => {
        if (!hoveredRef.current) {
          const next = (scenarioIdx + 1) % SCENARIOS.length;
          setActiveTab(next);
        }
      }, delay);
    });
  }, [clearTimers, resetState, addTimer]);

  // Run demo when tab changes
  useEffect(() => { runDemo(activeTab); }, [activeTab, runDemo]);

  // Cleanup on unmount
  useEffect(() => () => { runningRef.current = false; clearTimers(); }, [clearTimers]);

  const scenario = SCENARIOS[activeTab];
  const tabLabels = ["😡 Aggressive Parking", "🚨 Emergency", "🌍 Foreign Language", "😤 Abusive Message"];

  return (
    <section className="py-14 md:py-20" id="ai-moderator">
      <div className="max-w-6xl mx-auto px-6 md:px-8">
        <div className="text-center mb-14">
          <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">AI Communication Moderator</div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5">
            Raw message in.<br /><span className={gradientText}>Safe message out.</span>
          </h2>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto opacity-80">Every message passes through an AI pipeline in real time before it reaches the driver. Select a scenario and watch it work.</p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {tabLabels.map((label, i) => (
            <button key={i} type="button"
              className={`cursor-pointer px-5 py-2 rounded-full text-[0.78rem] font-bold tracking-wide border-[1.5px] whitespace-nowrap transition-all duration-200 ${
                activeTab === i
                  ? `${gradientBg} text-white border-transparent shadow-lg shadow-primary/25`
                  : "bg-white text-[#464554] border-[#c7c4d7] hover:border-[#4948d1] hover:text-[#4948d1]"
              }`}
              onClick={() => setActiveTab(i)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Demo Panel */}
        <div
          onMouseEnter={() => { hoveredRef.current = true; }}
          onMouseLeave={() => { hoveredRef.current = false; }}
        >
          <div className="max-w-4xl mx-auto bg-surface-container-lowest rounded-[2.5rem] border border-outline-variant/10 shadow-xl overflow-hidden" style={{ height: 620 }}>
            {/* Title bar */}
            <div className="flex items-center gap-2.5 px-8 pt-5 pb-4 border-b border-outline-variant/8 shrink-0">
              <div className="w-3 h-3 rounded-full bg-emergency/40" />
              <div className="w-3 h-3 rounded-full bg-urgent/40" />
              <div className="w-3 h-3 rounded-full bg-safe/40" />
              <span className="ml-2 text-[10px] font-label font-bold text-on-surface-variant/40 uppercase tracking-widest">NotifyDrivers · AI Moderation Pipeline</span>
            </div>

            {/* Body */}
            <div className="flex flex-col overflow-hidden p-8 pb-6" style={{ height: 563 }}>
              {/* Message grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 shrink-0" style={{ height: 280 }}>
                {/* BEFORE */}
                <div className="flex flex-col overflow-hidden" style={{ height: 280 }}>
                  <div className="h-8 flex items-center gap-2 mb-2 shrink-0">
                    <div className="w-6 h-6 rounded-full bg-emergency/10 flex items-center justify-center"><span className="material-symbols-outlined text-emergency" style={{ fontSize: 13 }}>person</span></div>
                    <span className="text-[10px] font-label font-extrabold uppercase tracking-widest text-emergency">Scanner sends</span>
                  </div>
                  <div className="rounded-[1.25rem] p-3.5 text-sm leading-relaxed bg-red-50 border-[1.5px] border-red-200 text-red-950 overflow-y-auto shrink-0" style={{ height: 188 }}>
                    {beforeText}
                    {showBeforeCursor && <span className="inline-block w-0.5 h-[1em] bg-current ml-px align-text-bottom animate-pulse" />}
                  </div>
                  <div className="h-8 flex flex-wrap gap-1.5 mt-2 shrink-0 overflow-hidden">
                    {visibleDetectTags.map((tag, i) => (
                      <span key={i} className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.7rem] font-extrabold border ${TAG_STYLES[tag.c]}`}>{tag.t}</span>
                    ))}
                  </div>
                </div>

                {/* AFTER */}
                <div className="flex flex-col overflow-hidden" style={{ height: 280 }}>
                  {/* Badge slot */}
                  <div className="h-9 overflow-hidden mb-2 shrink-0">
                    {showProcessing && (
                      <div className="flex items-center gap-2 px-5 py-3 rounded-full bg-[#4948d1]/6 border border-[#4948d1]/12 text-[0.8rem] font-bold text-[#4948d1] w-fit">
                        <svg className="shrink-0 animate-spin" width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M8 2a6 6 0 1 0 6 6" stroke="#4948d1" strokeWidth="2.2" strokeLinecap="round" /></svg>
                        {processingText}
                      </div>
                    )}
                    {!showProcessing && showAfterHeader && (
                      <div className="h-8 flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full ${gradientBg} flex items-center justify-center`}><span className="material-symbols-outlined text-white" style={{ fontSize: 12 }}>auto_awesome</span></div>
                        <span className="text-[10px] font-label font-extrabold uppercase tracking-widest text-primary">Driver receives</span>
                      </div>
                    )}
                  </div>
                  <div className={`rounded-[1.25rem] p-3.5 text-sm leading-relaxed bg-green-50 border-[1.5px] border-green-200 text-green-950 overflow-y-auto shrink-0 transition-opacity duration-300 ${showAfterBubble ? "opacity-100" : "opacity-0"}`} style={{ height: 188 }}>
                    {afterText}
                    {showAfterCursor && <span className="inline-block w-0.5 h-[1em] bg-current ml-px align-text-bottom animate-pulse" />}
                  </div>
                  <div className="h-8 flex flex-wrap gap-1.5 mt-2 shrink-0 overflow-hidden">
                    {visibleActionTags.map((tag, i) => (
                      <span key={i} className={`inline-flex items-center px-2.5 py-1 rounded-full text-[0.7rem] font-extrabold border ${TAG_STYLES[tag.c]}`}>{tag.t}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom zone */}
              <div className="flex-1 overflow-hidden mt-4 pt-4 border-t border-outline-variant/15 flex flex-col gap-3">
                {/* Smart Replies */}
                <div className={`shrink-0 transition-opacity duration-300 ${showReplies ? "opacity-100" : "opacity-0"}`} style={{ height: 110 }}>
                  <div className="h-6 flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-base text-primary">quickreply</span>
                    <span className="text-[10px] font-label font-extrabold uppercase tracking-widest text-on-surface-variant">AI-generated driver replies</span>
                  </div>
                  <div className="flex flex-wrap gap-2.5 overflow-hidden" style={{ height: 44 }}>
                    {scenario.replies.map((reply, i) => (
                      <div key={i} className={`px-3.5 py-2 rounded-full bg-surface-container-low border border-outline-variant/15 text-sm font-semibold text-on-surface whitespace-nowrap transition-opacity duration-200 ${visibleReplies[i] ? "opacity-100" : "opacity-0"}`}>
                        {reply}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Urgency Bar */}
                <div className={`shrink-0 transition-opacity duration-300 ${showUrgency ? "opacity-100" : "opacity-0"}`} style={{ height: 80 }}>
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border h-full ${scenario.urgency.bg}`}>
                    <span className={`material-symbols-outlined text-xl ${scenario.urgency.tc}`}>{scenario.urgency.icon}</span>
                    <div>
                      <p className={`text-xs font-label font-extrabold uppercase tracking-wide mb-0.5 ${scenario.urgency.tc}`}>{scenario.urgency.label}</p>
                      <p className="text-sm text-on-surface-variant leading-tight">{scenario.urgency.desc}</p>
                    </div>
                    <div className="ml-auto shrink-0">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold font-label border ${scenario.urgency.bg} ${scenario.urgency.tc}`}>{scenario.urgency.badge}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Replay */}
          <div className="text-center mt-5">
            <button type="button" onClick={() => runDemo(activeTab)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-outline-variant/25 bg-white text-sm font-semibold hover:border-primary/30 hover:text-primary transition-all">
              <span className="material-symbols-outlined text-base">replay</span>Replay
            </button>
          </div>
        </div>

        {/* Pipeline Explainer */}
        <div className="mt-20">
          <div className="text-center mb-10">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">One pipeline. Six jobs. One pass.</h3>
            <p className="text-on-surface-variant opacity-80 text-base">Everything happens in under 800ms — before the notification fires.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PIPELINE_FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-4 p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 hover:shadow-lg hover:-translate-y-1 transition-all">
                <div className={`w-[52px] h-[52px] rounded-2xl ${f.iconBg} flex items-center justify-center shrink-0 shadow-sm`}>
                  <span className={`material-symbols-outlined ${f.iconColor}`}>{f.icon}</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm mb-1">{f.title}</h4>
                  <p className="text-on-surface-variant text-xs leading-relaxed opacity-80">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────
// Main Page Component
// ─────────────────────────────────────────────────────────────────
export default function PageContent() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const heroLinks = [
    { id: "how-it-works", icon: "play_circle", iconColor: "text-primary", label: "How It Works" },
    { id: "ai-moderator", icon: "psychology", iconColor: "text-tertiary", label: "AI Moderator" },
    { id: "emergency", icon: "emergency", iconColor: "text-emergency", label: "Emergency" },
  ];

  return (
    <>
      {/* ── Breadcrumb ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-all font-medium">
          <span className="material-symbols-outlined text-lg">arrow_back</span>Back to Home
        </Link>
      </div>

      {/* ── Hero ── */}
      <section className="pt-8 pb-10 md:pt-12 md:pb-16 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[700px] h-[550px] bg-primary/5 rounded-full blur-[160px]" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[400px] bg-tertiary/5 rounded-full blur-[130px]" />
        </div>
        <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
          <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">Product</div>
          <h1 className="text-5xl md:text-7xl font-black tracking-[-0.04em] leading-[0.95] mb-6 max-w-4xl">
            The <span className={gradientText}>intelligence layer</span><br />for vehicle communication.
          </h1>
          <p className="text-lg md:text-xl text-on-surface-variant leading-relaxed max-w-2xl font-medium opacity-90 mb-10">
            Scan to resolution in under a minute. Emergency triage built in. Privacy by design. No app needed.
          </p>
          <div className="flex flex-wrap gap-3">
            {heroLinks.map((link) => (
              <button key={link.id} type="button" onClick={() => scrollTo(link.id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-outline-variant/25 bg-white text-sm font-semibold hover:border-primary/30 hover:text-primary transition-all">
                <span className={`material-symbols-outlined text-sm ${link.iconColor}`}>{link.icon}</span>{link.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-14 md:py-20 bg-surface-container-low" id="how-it-works">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-16">
            <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">How It Works</div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Six steps. Zero friction.</h2>
            <p className="text-on-surface-variant text-lg max-w-2xl mx-auto opacity-80">No app downloads. No account creation for the scanner. No confrontation. Just scan, send, resolve.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="p-8 bg-surface-container-lowest rounded-[2.5rem] border border-outline-variant/10 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all">
                <div className="text-[5rem] font-black leading-none text-primary/7 mb-3 tracking-[-0.05em]">{item.step}</div>
                <div className={`w-12 h-12 rounded-xl ${item.iconBg} flex items-center justify-center mb-4 ${item.iconColor}`}>
                  <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-on-surface-variant text-sm leading-relaxed opacity-80">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI Moderator Demo ── */}
      <AiModeratorDemo />

      {/* ── Use Cases ── */}
      <section className="py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-16">
            <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">Two Core Use Cases</div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Everyday parking. Critical emergencies.</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {USE_CASES.map((uc) => (
              <div key={uc.label} className={`p-10 bg-surface-container-lowest rounded-[2.5rem] border border-${uc.color}/20 shadow-sm hover:shadow-xl transition-all relative overflow-hidden`}>
                <div className={`absolute -top-16 -right-16 w-48 h-48 bg-${uc.color}/5 rounded-full`} />
                <div className="relative z-10">
                  <div className={`w-14 h-14 rounded-2xl bg-${uc.color}/10 flex items-center justify-center mb-8 text-${uc.color}`}>
                    <span className="material-symbols-outlined text-3xl">{uc.icon}</span>
                  </div>
                  <p className={`font-label font-black text-[10px] uppercase tracking-[0.2em] text-${uc.color} mb-3`}>{uc.label}</p>
                  <h3 className="text-2xl font-bold mb-4">{uc.title}</h3>
                  <p className="text-on-surface-variant leading-relaxed mb-8 opacity-80">{uc.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {uc.tags.map((tag) => (
                      <span key={tag} className={`px-3 py-1.5 rounded-full bg-${uc.color}/5 border border-${uc.color}/15 text-${uc.color} text-xs font-semibold`}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Emergency Classification ── */}
      <section className="py-14 md:py-20 bg-surface-container-low" id="emergency">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-16">
            <div className="font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-4">Emergency Classification</div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">AI knows when it&apos;s urgent.</h2>
            <p className="text-on-surface-variant text-lg max-w-2xl mx-auto opacity-80">Every scan classified in real time. The system adapts its response based on severity — automatically.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {EMERGENCY_TIERS.map((tier) => (
              <div key={tier.title} className={`p-8 rounded-[2.5rem] bg-surface-container-lowest border-2 border-${tier.color}/20 text-center hover:shadow-xl transition-all hover:-translate-y-1`}>
                <div className={`w-16 h-16 rounded-full bg-${tier.color}/10 flex items-center justify-center mx-auto mb-6`}>
                  <span className={`material-symbols-outlined text-3xl text-${tier.color} ${tier.pulse ? "animate-pulse" : ""}`}>{tier.icon}</span>
                </div>
                <h3 className={`text-2xl font-bold text-${tier.color} mb-2`}>{tier.title}</h3>
                <p className="text-on-surface-variant text-sm mb-5">{tier.desc}</p>
                <div className="space-y-2 text-left text-xs text-on-surface-variant">
                  {tier.checks.map((check) => (
                    <div key={check} className="flex items-center gap-2">
                      <span className={`material-symbols-outlined text-${tier.color} text-sm`} style={{ fontVariationSettings: "'FILL' 1,'wght' 400,'GRAD' 0,'opsz' 20" }}>check_circle</span>
                      {check}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
