"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PageContent() {
  const router = useRouter();

  // ── Reveal animation (replaces scriptContent initReveals + DOMContentLoaded) ─
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
    );

    const revealEls = document.querySelectorAll<HTMLElement>(".reveal:not(.visible)");
    revealEls.forEach((el) => observer.observe(el));

    // Immediately mark any reveal already in the viewport
    const timer = setTimeout(() => {
      document.querySelectorAll<HTMLElement>(".reveal:not(.visible)").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add("visible");
        }
      });
    }, 80);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <>

      {/* ── Back to Home ──────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 pt-6">
        
         <Link
  href="/"
  className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-all font-medium"
>
  <span className="material-symbols-outlined text-lg">arrow_back</span>
  {" "}Back to Home
</Link>
      </div>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="pt-8 pb-8 md:pt-10 md:pb-10 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[500px] bg-primary/5 rounded-full blur-[160px]" />
        </div>
        <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
          <div className="reveal font-label font-extrabold text-[10px] uppercase tracking-[0.2em] text-primary mb-3">
            Legal
          </div>
          <h1 className="reveal text-3xl md:text-4xl font-black tracking-[-0.03em] leading-[1.1] mb-4">
            Privacy Policy
          </h1>
          <p className="reveal text-sm text-on-surface-variant leading-relaxed max-w-2xl font-medium opacity-80">
            How we collect, use, and protect your personal data — designed around GDPR from day one.
          </p>
        </div>
      </section>

      {/* ── Content ───────────────────────────────────────────────────────── */}
      <section className="pb-12 md:pb-16">
        <div className="max-w-4xl mx-auto px-6 md:px-8">
          <div className="prose-legal">

            {/* Last updated badge */}
            <div className="last-updated">
              <span className="material-symbols-outlined text-sm">schedule</span>
              Last updated: March 2026
            </div>

            {/* Intro highlight */}
            <div className="highlight-box">
              <p>
                NotifyDrivers is committed to protecting your privacy. This policy explains what data
                we collect, why we collect it, how we use it, and your rights under UK GDPR and the
                Data Protection Act 2018.
              </p>
            </div>

            {/* ── Section 1 ── */}
            <h2>1. Who We Are</h2>
            <p>
              NotifyDrivers Ltd is registered in England &amp; Wales. We are the data controller for
              personal data collected through notifydrivers.co.uk and our platform services. For any
              data protection queries, contact us at{" "}
              <a href="mailto:contact@notifydrivers.co.uk" className="text-primary font-semibold text-sm hover:underline">
                contact@notifydrivers.co.uk
              </a>.
            </p>

            {/* ── Section 2 ── */}
            <h2>2. Data We Collect</h2>

            <h3>2.1 Account Holders (Registered Drivers)</h3>
            <ul>
              <li>Name and email address (for account creation and notifications)</li>
              <li>Phone number (for WhatsApp and SMS delivery)</li>
              <li>Vehicle registration mark (to link your QR sticker to your account)</li>
              <li>Notification preferences and communication settings</li>
              <li>Billing information (processed securely via our payment provider — we do not store card details)</li>
            </ul>

            <h3>2.2 Scanners (People Who Scan a QR Sticker)</h3>
            <ul>
              <li>We collect <strong>no personal data</strong> from scanners</li>
              <li>No account, name, email, or device identity is required or stored</li>
              <li>Message content typed by the scanner is processed by AI and delivered, then discarded</li>
            </ul>

            <h3>2.3 Technical Data</h3>
            <ul>
              <li>IP addresses (anonymised after processing, used for security and abuse prevention)</li>
              <li>Browser type and approximate location (city-level only, for emergency routing)</li>
              <li>Cookie data (see our <a href="/cookies">Cookies Policy</a>)</li>
            </ul>

            {/* ── Section 3 ── */}
            <h2>3. How We Use Your Data</h2>
            <ul>
              <li><strong>To deliver the service:</strong> sending notifications to your preferred channels (WhatsApp, SMS, push)</li>
              <li><strong>To moderate messages:</strong> AI processing of incoming scan messages before delivery to you</li>
              <li><strong>To manage your account:</strong> billing, sticker replacement, notification history</li>
              <li><strong>For safety:</strong> detecting and routing emergency scans appropriately</li>
              <li><strong>To improve the platform:</strong> aggregated, anonymised analytics on scan patterns</li>
              <li><strong>To communicate with you:</strong> service updates, account notices, and (with your consent) product news</li>
            </ul>

            {/* ── Section 4 ── */}
            <h2>4. Legal Basis for Processing</h2>
            <ul>
              <li><strong>Contract performance:</strong> processing your data to deliver the service you signed up for</li>
              <li><strong>Legitimate interests:</strong> security, fraud prevention, service improvement</li>
              <li><strong>Consent:</strong> marketing communications (you can withdraw at any time)</li>
              <li><strong>Legal obligation:</strong> compliance with UK law where required</li>
            </ul>

            {/* ── Section 5 ── */}
            <h2>5. Data Sharing</h2>
            <p>We do not sell your personal data. We share data only with:</p>
            <ul>
              <li><strong>WhatsApp / Meta:</strong> to deliver WhatsApp notifications (governed by Meta's terms)</li>
              <li><strong>SMS providers:</strong> to deliver SMS messages to your registered phone number</li>
              <li><strong>AI processing providers:</strong> message content is passed to our AI pipeline for moderation (processed under strict data processing agreements)</li>
              <li><strong>Payment processors:</strong> for billing (we use PCI-compliant third parties and never store card data)</li>
              <li><strong>Legal authorities:</strong> if required by UK law or court order</li>
            </ul>

            {/* ── Section 6 ── */}
            <h2>6. Data Retention</h2>
            <ul>
              <li>Account data: retained while your account is active and for 90 days after deletion</li>
              <li>Message content: processed and discarded — not stored after delivery</li>
              <li>Scanner IP addresses: anonymised within 24 hours</li>
              <li>Billing records: 7 years (UK legal requirement)</li>
            </ul>

            {/* ── Section 7 ── */}
            <h2>7. Your Rights</h2>
            <p>Under UK GDPR you have the right to:</p>
            <ul>
              <li><strong>Access</strong> the personal data we hold about you</li>
              <li><strong>Rectification</strong> of inaccurate data</li>
              <li><strong>Erasure</strong> ("right to be forgotten") — request deletion of your account and data</li>
              <li><strong>Restriction</strong> of processing in certain circumstances</li>
              <li><strong>Data portability</strong> — receive your data in a machine-readable format</li>
              <li><strong>Object</strong> to processing based on legitimate interests</li>
              <li><strong>Withdraw consent</strong> for marketing at any time</li>
            </ul>
            <p>
              To exercise any right, email{" "}
              <a href="mailto:contact@notifydrivers.co.uk" className="text-primary font-semibold text-sm hover:underline">
                contact@notifydrivers.co.uk
              </a>. We will respond within 30 days. You also have the right to lodge a complaint with
              the{" "}
              <a href="https://ico.org.uk" target="_blank" rel="noopener">
                Information Commissioner's Office (ICO)
              </a>.
            </p>

            {/* ── Section 8 ── */}
            <h2>8. Security</h2>
            <p>
              We implement industry-standard security measures including encryption in transit (TLS),
              encrypted QR tokens, access controls, and regular security reviews. No system is 100%
              secure — if you believe your account has been compromised, contact us immediately.
            </p>

            {/* ── Section 9 ── */}
            <h2>9. International Transfers</h2>
            <p>
              Your data is processed primarily in the UK and EEA. Where data is transferred outside
              these regions (e.g. AI processing infrastructure), we ensure appropriate safeguards are
              in place under UK GDPR Article 46.
            </p>

            {/* ── Section 10 ── */}
            <h2>10. Changes to This Policy</h2>
            <p>
              We may update this policy from time to time. We will notify registered users of material
              changes by email. Continued use of the platform after changes constitutes acceptance of
              the updated policy.
            </p>

            {/* ── Section 11 ── */}
            <h2>11. Contact</h2>
            <p>
              NotifyDrivers Ltd ·{" "}
              <a href="mailto:contact@notifydrivers.co.uk" className="text-primary font-semibold text-sm hover:underline">
                contact@notifydrivers.co.uk
              </a>{" "}
              · Registered in England &amp; Wales
            </p>

          </div>
        </div>
      </section>
    </>
  );
}
