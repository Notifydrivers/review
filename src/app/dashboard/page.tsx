
import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Dashboard | NotifyDrivers",
  description:
    "Manage your vehicles, alerts, billing, and QR sticker orders.",
};

export default function Page() {
  return <PageContent />;
}
