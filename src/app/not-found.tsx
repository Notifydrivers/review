// src/app/not-found.tsx
// Shown automatically by Next.js for any unmatched route (404)

import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.webp"
              alt="NotifyDrivers"
              width={300}
              height={243}
              style={{ height: "42px", width: "auto" }}
            />
            <span className="text-2xl font-black text-gradient tracking-tighter">
              NotifyDrivers
            </span>
          </Link>
        </div>

        {/* 404 */}
        <div className="mb-6">
          <p className="text-[120px] font-black leading-none text-gradient opacity-20 select-none">
            404
          </p>
        </div>

        {/* Message */}
        <h1 className="text-2xl font-black text-on-background tracking-tight mb-3">
          Page not found
        </h1>
        <p className="text-on-surface-variant text-sm leading-relaxed mb-8 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved.
          If you scanned a QR code, make sure the full URL was captured correctly.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="luminous-gradient text-white px-8 py-3.5 rounded-full text-sm font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            Go to homepage
          </Link>
          <Link
            href="/contact"
            className="border border-outline-variant/30 bg-white px-8 py-3.5 rounded-full text-sm font-bold text-on-surface-variant hover:bg-surface-container transition-all duration-300"
          >
            Contact support
          </Link>
        </div>

        {/* QR hint */}
        <p className="mt-10 text-xs text-on-surface-variant/50 font-medium">
          Trying to report a vehicle issue?{" "}
          <Link href="/alert/demo" className="text-primary hover:underline">
            Try the demo alert
          </Link>
        </p>

      </div>
    </div>
  );
}
