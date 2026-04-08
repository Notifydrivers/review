// src/app/error.tsx
// Catches runtime errors on all public routes
"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[NotifyDrivers] Runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">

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

        <div className="mb-6">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
              <span className="material-symbols-outlined text-3xl text-rose-500">
                error
              </span>
            </div>
          </div>
          <h1 className="text-2xl font-black text-on-background tracking-tight mb-3">
            Something went wrong
          </h1>
          <p className="text-on-surface-variant text-sm leading-relaxed mb-8 max-w-sm mx-auto">
            An unexpected error occurred. Our team has been notified.
            Please try again or contact support if the problem persists.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="luminous-gradient text-white px-8 py-3.5 rounded-full text-sm font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            Try again
          </button>
          <Link
            href="/"
            className="border border-outline-variant/30 bg-white px-8 py-3.5 rounded-full text-sm font-bold text-on-surface-variant hover:bg-surface-container transition-all duration-300"
          >
            Go to homepage
          </Link>
        </div>

      </div>
    </div>
  );
}
