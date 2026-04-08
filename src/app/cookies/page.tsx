import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "NotifyDrivers cookie policy — what cookies we use, why we use them, and how to manage your preferences.",
};

export default function Page() {
  return <PageContent />;
}
