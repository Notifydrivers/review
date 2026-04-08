"use client";
// Owns: chat view, polling for driver reply
// Receives: reasons + note + alertId from AlertContent

import { useState, useEffect, useRef, useCallback } from "react";
import { getAlertStatus } from "@/lib/alert.service";
import { REASONS } from "./AlertLanding";

// ── Types ──────────────────────────────────────────────────────────────────
interface Props {
  token:    string;
  reasons:  string[];
  note:     string;
  alertId:  string;
}

// ── Component ──────────────────────────────────────────────────────────────
export default function AlertChat({ token, reasons, note, alertId }: Props) {
  const [showDriverReply, setShowDriverReply] = useState(false);
  const [replyText, setReplyText]             = useState("");
  const [replyTime, setReplyTime]             = useState("");
  const [statusReplied, setStatusReplied]     = useState(false);
  const [sentTime, setSentTime]               = useState("");
  const [chatTimestamp, setChatTimestamp]     = useState("");

  const chatAreaRef  = useRef<HTMLDivElement>(null);
  const pollRef      = useRef<ReturnType<typeof setInterval> | null>(null);

  const nowStr = () =>
    new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  const scrollChat = useCallback(() => {
    setTimeout(() => {
      if (chatAreaRef.current)
        chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
    }, 60);
  }, []);

  // ── Poll for driver reply ─────────────────────────────────────────────────
  const startPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);

    pollRef.current = setInterval(async () => {
      try {
        const status = await getAlertStatus(token, alertId);
        if (status.replied) {
          setShowDriverReply(true);
          setReplyText(
            status.replyText ??
            "So sorry about that! I'm heading out now — will sort it in about 2 minutes."
          );
          setReplyTime(nowStr());
          setStatusReplied(true);
          if (pollRef.current) clearInterval(pollRef.current);
        }
      } catch {
        // silent fail — keep polling
      }
    }, 3000);
  }, [token, alertId]);

  // ── Mount ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    document.body.classList.add("chat-mode");
    const t = nowStr();
    setSentTime(t);
    setChatTimestamp("Today, " + t);
    startPolling();

    return () => {
      document.body.classList.remove("chat-mode");
      if (pollRef.current) clearInterval(pollRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Auto-scroll on new content ────────────────────────────────────────────
  useEffect(() => { scrollChat(); }, [showDriverReply, scrollChat]);

  // ── First reason icon ─────────────────────────────────────────────────────
  const firstReasonIcon =
    REASONS.find((r) => r.id === reasons[0])?.icon ?? "info";

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-header-top">
          <div className="chat-header-info">
            <div className="chat-header-title">
              <span className="material-symbols-outlined">shield</span>
              Anonymous Chat
            </div>
            <div className="chat-header-sub">
              <span className="material-symbols-outlined">lock</span>
              Your identity is hidden from the driver
            </div>
          </div>
        </div>

        <div className="chat-status-bar">
          <div className="status-step done">
            <span className="material-symbols-outlined">check_circle</span> Sent
          </div>
          <div className="status-divider" />
          <div className={`status-step ${statusReplied ? "done" : "pending"}`}>
            <span className="material-symbols-outlined">reply</span> Replied
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="chat-area" ref={chatAreaRef}>
        <div className="time-divider"><span>{chatTimestamp}</span></div>

        {/* System message */}
        <div className="msg-row system">
          <div className="bubble bubble-system">
            <span className="material-symbols-outlined">notifications_active</span>
            <strong>Driver notified</strong> via WhatsApp/SMS. Waiting for response.
          </div>
        </div>

        {/* Sent message */}
        <div className="msg-row out">
          <div>
            <div className="bubble bubble-out">
              {reasons.length > 0 && (
                <div className="reason-tag">
                  <span className="material-symbols-outlined">{firstReasonIcon}</span>
                  {reasons.join(" · ")}
                </div>
              )}
              {note ||
                "Hi, I need to alert you about your vehicle. Please check it when you get a chance. Thank you."}
              <div className="ai-rewrite-tag">
                <span className="material-symbols-outlined">auto_awesome</span> Refined by AI
              </div>
            </div>
            <div className="msg-meta">
              <span className="msg-time">{sentTime}</span>
              <span className="msg-status">
                <span className="material-symbols-outlined">done_all</span>
              </span>
            </div>
          </div>
        </div>

        {/* Driver reply */}
        {showDriverReply && (
          <div className="msg-row in">
            <div>
              <div className="driver-label">
                <span className="material-symbols-outlined">directions_car</span> Driver
              </div>
              <div className="bubble bubble-in">{replyText}</div>
              <div className="msg-meta">
                <span className="msg-time">{replyTime}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Anonymous footer */}
      <div className="anon-footer">
        <span className="material-symbols-outlined">visibility_off</span>
        End-to-end anonymous · Powered by NotifyDrivers
      </div>
    </>
  );
}
