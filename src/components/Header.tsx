"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Don't render on alert pages (they have their own header)
  if (pathname.startsWith("/alert") || pathname.startsWith("/dashboard")) return null;

  const navigate = (path: string) => {
    setMobileOpen(false);
    router.push(path);
  };

  return (
    <>
      <nav className="sticky top-0 w-full z-50 bg-white/70 backdrop-blur-2xl border-b border-outline-variant/10">
        <div className="flex justify-between items-center w-full px-6 md:px-8 py-4 max-w-[1440px] mx-auto">
          <a
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <Image
  src="/logo.webp"
  alt="NotifyDrivers"
  width={300}
  height={243}
  style={{ height: "38px", width: "auto" }}
  priority
/>
            <span className="text-2xl font-black text-gradient tracking-tighter">
              NotifyDrivers
            </span>
          </a>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            <a
              className="nav-link text-sm font-medium text-on-surface-variant hover:text-primary transition-all cursor-pointer"
              onClick={() => navigate("/about")}
            >
              About Us
            </a>
            <a
              className="nav-link text-sm font-medium text-on-surface-variant hover:text-primary transition-all cursor-pointer"
              onClick={() => navigate("/product")}
            >
              Product
            </a>
            <a
              className="nav-link text-sm font-medium text-on-surface-variant hover:text-primary transition-all cursor-pointer"
              onClick={() => navigate("/contact")}
            >
              Contact Us
            </a>
            <a
              className="nav-link text-sm font-medium text-on-surface-variant hover:text-primary transition-all cursor-pointer"
              onClick={() => navigate("/pricing")}
            >
              Pricing
            </a>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/signup")}
              className="luminous-gradient text-white px-6 py-2.5 rounded-full text-sm font-bold hover:shadow-[0_8px_20px_rgba(73,72,209,0.3)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300 hidden md:block"
            >
              Join the Waitlist
            </button>
            <button
              className="md:hidden text-on-surface"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <span className="material-symbols-outlined text-2xl">
                {mobileOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed top-[65px] left-0 right-0 z-40 bg-white/95 backdrop-blur-2xl border-b border-outline-variant/10 flex flex-col gap-1 p-6 md:hidden">
          <a className="block py-3 text-on-surface font-semibold cursor-pointer" onClick={() => navigate("/")}>Home</a>
          <a className="block py-3 text-on-surface font-semibold cursor-pointer" onClick={() => navigate("/about")}>About Us</a>
          <a className="block py-3 text-on-surface font-semibold cursor-pointer" onClick={() => navigate("/product")}>Product</a>
          <a className="block py-3 text-on-surface font-semibold cursor-pointer" onClick={() => navigate("/contact")}>Contact Us</a>
          <a className="block py-3 text-on-surface font-semibold cursor-pointer" onClick={() => navigate("/pricing")}>Pricing</a>
          <button
            onClick={() => navigate("/signup")}
            className="luminous-gradient text-white w-full py-3 rounded-full text-sm font-bold mt-3"
          >
            Join the Waitlist
          </button>
        </div>
      )}
    </>
  );
}
