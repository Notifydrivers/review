import type { Metadata } from "next";
import PageContent from "./PageContent";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about NotifyDrivers — the UK team building AI-powered anonymous vehicle communication to make roads safer for everyone.",
};

export default function Page() {
  return <PageContent />;
}
