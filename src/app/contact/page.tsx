import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the NotifyDrivers team. We're here to help with questions about your account, sticker orders, or anything else.",
};

export default function Page() {
  return <PageContent />;
}
