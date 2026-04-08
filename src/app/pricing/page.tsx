import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple, transparent pricing for NotifyDrivers. Protect your vehicle from £3.99/month. Order your QR sticker and start receiving anonymous alerts instantly.",
};

export default function Page() {
  return <PageContent />;
}
