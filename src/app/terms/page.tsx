import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "NotifyDrivers terms of service — the rules and conditions for using our vehicle communication platform.",
};

export default function Page() {
  return <PageContent />;
}
