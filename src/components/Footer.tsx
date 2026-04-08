"use client";

import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
export default function Footer() {
  const router = useRouter();
  const pathname = usePathname();

  // Don't render on alert pages (they have their own footer)
 if (pathname.startsWith("/alert") || pathname.startsWith("/dashboard")) return null;

  const navigate = (path: string) => {
    router.push(path);
  };

  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant/10 pt-10 mt-10">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-12 pb-8 items-start">
        {/* Brand column */}
        <div>
          <a
            className="flex items-center gap-2.5 mb-6 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <Image
  src="/logo.webp"
  alt="NotifyDrivers"
  width={300}
  height={243}
  style={{ height: "34px", width: "auto" }}
/>
            <span className="text-2xl font-black text-gradient tracking-tighter">
              NotifyDrivers
            </span>
          </a>
          <p className="text-on-surface-variant/70 text-sm leading-relaxed max-w-xs font-medium">
            AI-powered vehicle communication and safety platform. Built for the UK. Designed for trust.
          </p>
        </div>

        {/* Product column */}
        <div>
          <h4 className="font-label font-black text-[10px] uppercase tracking-[0.2em] text-primary mb-4">
            Product
          </h4>
          <ul className="space-y-2">
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold cursor-pointer" onClick={() => navigate("/product#how-it-works")}>
                How It Works
              </a>
            </li>
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold cursor-pointer" onClick={() => navigate("/product#ai-moderator")}>
                AI Moderator
              </a>
            </li>
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold cursor-pointer" onClick={() => navigate("/product#emergency")}>
                Emergency Safety
              </a>
            </li>
          </ul>
        </div>

        {/* Company column */}
        <div>
          <h4 className="font-label font-black text-[10px] uppercase tracking-[0.2em] text-primary mb-8">
           Company
          </h4>
          <ul className="space-y-2">
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold cursor-pointer" onClick={() => navigate("/about")}>
                About Us
              </a>
            </li>
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold cursor-pointer" onClick={() => navigate("/contact")}>
                Contact
              </a>
            </li>
          </ul>
        </div>

        {/* Legal column */}
        <div>
          <h4 className="font-label font-black text-[10px] uppercase tracking-[0.2em] text-primary mb-8">
            Legal
          </h4>
          <ul className="space-y-2">
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold" href="/privacy">
                Privacy Policy
              </a>
            </li>
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold" href="/terms">
                Terms of Service
              </a>
            </li>
            <li>
              <a className="text-on-surface-variant/70 hover:text-primary transition-colors text-sm font-semibold" href="/cookies">
                Cookies Policy
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 pb-6">
        <div className="pt-6 border-t border-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] text-on-surface-variant/50 font-black uppercase tracking-[0.1em]">
            &copy; 2026 NotifyDrivers Ltd. All rights reserved.
          </p>
          <p className="text-[10px] text-on-surface-variant/50 font-black uppercase tracking-[0.1em]">
            notifydrivers.co.uk
          </p>
        </div>
      </div>
    </footer>
  );
}
