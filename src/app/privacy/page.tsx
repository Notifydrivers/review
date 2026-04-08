import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "NotifyDrivers privacy policy — how we collect, use, and protect your personal data in compliance with UK GDPR.",
};

export default function Page() {
  return <PageContent />;
}
