import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Product",
  description: "How NotifyDrivers works — anonymous QR alerts, AI message refinement, WhatsApp and SMS delivery. No app needed. Built for the UK.",
};

export default function Page() {
  return <PageContent />;
}
