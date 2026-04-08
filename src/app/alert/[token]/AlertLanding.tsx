"use client";
// Owns: reason selection, photo, note, send logic, success overlay
// Calls onSuccess(reasons, note) → parent switches to chat view
import { sendAlert } from "@/lib/alert.service";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
// ─────────────────────────────────────────────────────────────────────────────
// Shared data / constants
// ─────────────────────────────────────────────────────────────────────────────
export const REASONS = [
  { id: "Lights left on",  icon: "lightbulb",    emergency: false },
  { id: "Blocking car",    icon: "block",         emergency: false },
  { id: "Window open",     icon: "sensor_window", emergency: false },
  { id: "Parking issue",   icon: "local_parking", emergency: false },
  { id: "Delivery access", icon: "local_shipping",emergency: false },
  { id: "Emergency",       icon: "emergency",     emergency: true  },
];
export const WaSvg = () => (
  <svg className="wa-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────
interface Props {
  token: string;
  registration: string;
  location: string;
  onSuccess: (reasons: string[], note: string, alertId: string) => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function AlertLanding({ token, registration, location, onSuccess }: Props) {
  // Reason selection
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [selectionError, setSelectionError]   = useState<string | null>(null);

  // Photo
  const [photo, setPhoto]               = useState<string | null>(null);
  const [photoConfirmed, setPhotoConfirmed] = useState(false);
  const [photoAnalysing, setPhotoAnalysing] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
    const alertIdRef    = useRef<string>("");

  // Note
  const [note, setNote] = useState("");

  // Send
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  // Success overlay + countdown
  const [showOverlay, setShowOverlay] = useState(false);
  const [countdown, setCountdown]     = useState(3);

  // ── Overlay countdown ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!showOverlay) return;
    setCountdown(3);
    const id = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(id); handleGoToChat(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showOverlay]);

  // ── Reason selection ───────────────────────────────────────────────────────
  const handleReasonClick = (reason: string) => {
    setSelectionError(null);
    setSelectedReasons(prev => {
      const isEmergency = reason === "Emergency";
      const emergencyOn = prev.includes("Emergency");
      const alreadyOn   = prev.includes(reason);
      if (isEmergency) return alreadyOn ? [] : ["Emergency"];
      if (emergencyOn) { setSelectionError("Unselect Emergency to choose other reasons."); return prev; }
      if (alreadyOn)   return prev.filter(r => r !== reason);
      if (prev.length >= 3) { setSelectionError("You can select up to 3 reasons."); return prev; }
      return [...prev, reason];
    });
  };

  // ── Photo ──────────────────────────────────────────────────────────────────
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSendError("Photo must be under 5MB. Please take a new photo.");
      if (photoInputRef.current) photoInputRef.current.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
      setPhotoConfirmed(false);
      setPhotoAnalysing(true);
      setTimeout(() => setPhotoAnalysing(false), 2000);
    };
    reader.readAsDataURL(file);
  };
  const handleRetake = () => {
    setPhoto(null);
    setPhotoConfirmed(false);
    setPhotoAnalysing(false);
    if (photoInputRef.current) photoInputRef.current.value = "";
    setTimeout(() => photoInputRef.current?.click(), 100);
  };

  // ── Send ───────────────────────────────────────────────────────────────────
  const handleSend = async () => {
  setSendError(null);
  const hasReason = selectedReasons.length > 0;
  const hasPhoto  = !!photo;
  if (!hasReason && !hasPhoto) { setSendError("Please select at least one reason or upload a photo."); return; }
  if (hasPhoto && !photoConfirmed) { setSendError("Please confirm the photo before sending."); return; }

  setIsSending(true);
  try {
    const result = await sendAlert({ token, reasons: selectedReasons, note });
    if (!result.success) {
      setSendError(result.error ?? "Something went wrong. Please try again.");
      return;
    }
    alertIdRef.current = result.alertId ?? "";
    setShowOverlay(true);
  } catch {
    setSendError("Something went wrong. Please try again.");
  } finally {
    setIsSending(false);
  }
};
const handleGoToChat = () => {
    setShowOverlay(false);
    onSuccess(selectedReasons, note, alertIdRef.current || `alert_${Date.now()}_demo`);
  };
  // ── Step state ─────────────────────────────────────────────────────────────
  const step1Done = selectedReasons.length > 0 || !!photo;

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div id="view-landing">
      <div className="alert-container">

        {/* ── Header ── */}
        <div className="header">
          <div className="brand">
            <Image
  src="/logo.webp"
  alt="NotifyDrivers"
  width={300}
  height={243}
  style={{ height: "36px", width: "auto" }}
/>
            <span className="brand-text" style={{ background: "linear-gradient(to right,#4948d1,#923492)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              NotifyDrivers
            </span>
          </div>
          <div className="header-badge">Online</div>
        </div>

        {/* ── Vehicle Hero ── */}
        <div className="vehicle-hero">
          <div className="vehicle-hero-top">
            <div className="hero-label">Vehicle Identified</div>
            {/* TODO Phase 2: replace with real registration from token lookup */}
            <div className="vehicle-plate">{registration}</div>
          </div>
          <div className="vehicle-hero-bottom">
            {/* TODO Phase 2: replace with real location */}
            <span className="v-chip">{location}</span>
          </div>
        </div>

        {/* ── Anon Banner ── */}
        <div className="anon-banner">
          <div className="anon-icon">
            <span className="material-symbols-outlined">visibility_off</span>
          </div>
          <div className="anon-text">
            <strong>Your identity is fully anonymous.</strong> Your personal details, phone number, and location are never shared with the driver.
          </div>
        </div>

        {/* ── Step Indicator ── */}
        <div className="step-indicator">
          <div className="step active">
            <div className="step-num">
              {step1Done
                ? <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--primary)", fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                : "1"}
            </div>
            <div className="step-label">Reason</div>
          </div>
          <div className="step-line" />
          <div className={`step ${step1Done ? "active" : "pending"}`}>
            <div className="step-num">2</div>
            <div className="step-label">Message</div>
          </div>
          <div className="step-line" />
          <div className={`step ${isSending || showOverlay ? "active" : "pending"}`}>
            <div className="step-num">3</div>
            <div className="step-label">Send</div>
          </div>
        </div>

        {/* ── Reason Cards ── */}
        <div className="section">
          <div className="section-title">What&rsquo;s happening?</div>
          <div className="section-sub">Select the reason you need to reach the driver.</div>
          <div className="reason-grid">
            {REASONS.map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleReasonClick(r.id)}
                className={[
                  "reason-card",
                  r.emergency ? "emergency" : "",
                  selectedReasons.includes(r.id) ? "selected" : "",
                ].filter(Boolean).join(" ")}
              >
                <div className="reason-icon">
                  <span className="material-symbols-outlined">{r.icon}</span>
                </div>
                <span className="reason-name">{r.id}</span>
              </button>
            ))}
          </div>
          {selectionError && <div className="selection-error">{selectionError}</div>}

          {/* ── Photo ── */}
          <div className="photo-row">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: "none" }}
              onChange={handlePhotoChange}
            />
            {!photo && (
              <button className="photo-option" type="button" onClick={() => photoInputRef.current?.click()}>
                <span className="material-symbols-outlined">photo_camera</span>
                <span>Take a photo instead — AI will handle it</span>
              </button>
            )}
            {photo && (
              <div className="photo-preview active">
                <img src={photo} alt="Captured" />
                <div className="photo-preview-overlay">
                  <div className={`photo-preview-badge${photoAnalysing ? "" : " done"}`}>
                    <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1", animation: photoAnalysing ? "spin 1s linear infinite" : "none" }}>
                      {photoAnalysing ? "progress_activity" : "check_circle"}
                    </span>
                    {photoAnalysing ? " AI analysing photo…" : " Photo ready to send"}
                  </div>
                  <div className="photo-actions">
                    <button className="photo-action-btn" type="button" onClick={handleRetake}>
                      <span className="material-symbols-outlined">refresh</span> Retake
                    </button>
                    <button
                      className={`photo-action-btn confirm`}
                      type="button"
                      onClick={() => setPhotoConfirmed(true)}
                      disabled={photoConfirmed}
                    >
                      <span className="material-symbols-outlined">check</span>
                      {photoConfirmed ? "Confirmed" : "Use Photo"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Note ── */}
        <div className="message-section">
          <div className="message-label">
            Add a note <span className="optional-tag">Optional</span>
          </div>
          <div className="message-input">
            <textarea
              placeholder="Describe the situation briefly…"
              maxLength={250}
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <div className="message-meta">
              <div className="ai-tag">
                <span className="material-symbols-outlined">auto_awesome</span> AI-refined
              </div>
              <div className="char-counter">{note.length}/250</div>
            </div>
          </div>
        </div>

        {/* ── Send ── */}
        <div className="cta-section">
          <button
            className={`btn-send${isSending ? " sending" : ""}`}
            type="button"
            onClick={handleSend}
            disabled={isSending}
          >
            <span className="material-symbols-outlined">send</span>
            {isSending ? "Sending…" : "Send Anonymous Message"}
          </button>
          {sendError && <div className="send-error">{sendError}</div>}
        </div>

        {/* ── Info Cards ── */}
        <div className="info-cards">
          <div className="info-card">
            <div className="info-icon ai-icon">
              <span className="material-symbols-outlined">auto_awesome</span>
            </div>
            <div className="info-text">
              <strong>AI-powered delivery.</strong> Your message is refined — aggression removed, language translated — before it reaches the driver.
            </div>
          </div>
          <div className="info-card">
            <div className="info-icon lock-icon">
              <span className="material-symbols-outlined">lock</span>
            </div>
            <div className="info-text">
              <strong>Fully anonymous.</strong> The driver receives your alert via WhatsApp/SMS but never sees your personal details. GDPR compliant.
            </div>
          </div>
        </div>

        {/* ── Sign-Up Banner ── */}
        <div className="driver-signup-banner">
          <div className="signup-glow" />
          <div className="signup-content">
            <div className="signup-icon-row">
              <div className="signup-icon">
                <span className="material-symbols-outlined">notifications_active</span>
              </div>
            </div>
            <div className="signup-headline">Own a car?</div>
            <div className="signup-subtext">
              Get instant alerts when someone needs you — parking issues, emergencies, or anything about your vehicle, straight to your WhatsApp.
            </div>
            <a href="/signup" className="signup-cta">
              <span className="material-symbols-outlined">arrow_forward</span>
              Protect Your Vehicle Now
            </a>
          </div>
        </div>

        {/* ── Footer ── */}
  <div className="footer" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
  <div className="footer-header" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
   <Image
  src="/logo.webp"
  alt="NotifyDrivers"
  width={300}
  height={243}
  className="footer-logo"
  style={{ width: "auto" }}
/>
    <span className="footer-brand">NotifyDrivers</span>
  </div>
  <p className="footer-text" style={{ fontWeight: 300, color: "#9ca3af" }}>
    AI-powered vehicle communication · Built for the UK
  </p>
</div>
      </div>

      {/* ── Success Overlay ── */}
      <div className={`overlay${showOverlay ? " active" : ""}`}>
        <div className="success-card">
          <div className="success-check">
            <span className="material-symbols-outlined">check_circle</span>
          </div>
          <div className="success-title">Driver Notified</div>
          <div className="success-desc">
            Your message has been delivered via WhatsApp/SMS. You&rsquo;ll be redirected to the live chat.
          </div>
            <div className="redirect-countdown">
            Redirecting to chat in <strong>{countdown}</strong>s&hellip;
          </div>
          <button className="success-close" type="button" onClick={handleGoToChat}>
            Go to Chat Now
          </button>
        </div>
      </div>
    </div>
  );
}
