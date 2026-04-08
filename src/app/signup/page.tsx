import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Sign In / Sign Up",
  description: "Create your NotifyDrivers account or sign in to manage your vehicle alerts, QR sticker orders, and notification settings.",
};

export default function Page() {
  return <PageContent />;
}
