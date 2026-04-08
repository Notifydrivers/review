"use client";
// Orchestrates: which view is shown + the data that passes landing → chat
// Does NOT contain any UI — that lives in AlertLanding and AlertChat

import { useState } from "react";
import AlertLanding from "./AlertLanding";
import AlertChat from "./AlertChat";

interface Props {
  token:        string;
  registration: string;
  location:     string;
}

// Shared data that travels from landing (created) → chat (displayed)
interface SentData {
  reasons: string[];
  note:    string;
  alertId: string;
}

export default function AlertContent({ token, registration, location }: Props) {
  const [view, setView]         = useState<"landing" | "chat">("landing");
  const [sentData, setSentData] = useState<SentData>({
    reasons: [],
    note:    "",
    alertId: "",
  });

  const handleSuccess = (reasons: string[], note: string, alertId: string) => {
    setSentData({ reasons, note, alertId });
    setView("chat");
  };

  if (view === "chat") {
    return (
      <AlertChat
        token={token}
        reasons={sentData.reasons}
        note={sentData.note}
        alertId={sentData.alertId}
      />
    );
  }

  return (
    <AlertLanding
      token={token}
      registration={registration}
      location={location}
      onSuccess={handleSuccess}
    />
  );
}
