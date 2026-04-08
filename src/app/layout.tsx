import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// ── Self-hosted fonts via next/font ────────────────────────────────
const inter = Inter({
  subsets:  ["latin"],
  variable: "--font-inter",
  display:  "swap",
  weight:   ["400", "500", "600", "700", "800", "900"],
});

const manrope = Manrope({
  subsets:  ["latin"],
  variable: "--font-manrope",
  display:  "swap",
  weight:   ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "NotifyDrivers | AI-Powered Vehicle Communication & Safety Platform",
    template: "%s | NotifyDrivers",
  },
  description:
    "Anonymous QR alerts for vehicles, powered by AI. Reach any driver instantly. De-escalate conflict. Handle emergencies. No app needed. Built for the UK.",
  metadataBase: new URL("https://notifydrivers.co.uk"),
  icons: {
    icon:  "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type:        "website",
    locale:      "en_GB",
    url:         "https://notifydrivers.co.uk",
    siteName:    "NotifyDrivers",
    title:       "NotifyDrivers | AI-Powered Vehicle Communication & Safety Platform",
    description: "Anonymous QR alerts for vehicles, powered by AI. Reach any driver instantly. De-escalate conflict. Handle emergencies. No app needed. Built for the UK.",
    images: [
      {
        url:    "/og-image.png",
        width:  1200,
        height: 630,
        alt:    "NotifyDrivers — AI-Powered Vehicle Communication",
      },
    ],
  },
  twitter: {
    card:        "summary_large_image",
    title:       "NotifyDrivers | AI-Powered Vehicle Communication & Safety Platform",
    description: "Anonymous QR alerts for vehicles, powered by AI. Reach any driver instantly. De-escalate conflict. Handle emergencies. No app needed. Built for the UK.",
    images:      ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width:      "device-width",
  initialScale: 1,
  themeColor: "#061d32",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${inter.variable} ${manrope.variable}`}
    >
      <head>
        {/* Material Symbols — kept on CDN as it's an icon font not text */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-body">
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
