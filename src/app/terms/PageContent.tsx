"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";


export default function PageContent() {
  const router = useRouter();

  // ── Reveal animations (.reveal elements need IntersectionObserver to become
  //    visible — the original scriptContent stub `(function(){` had no logic) ──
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
        <a
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary transition-all font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          {" "}Back to Home
        </a>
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
            Terms &amp; Conditions
          </h1>
          <p className="reveal text-sm text-on-surface-variant leading-relaxed max-w-2xl font-medium opacity-80">
            The rules and responsibilities that govern use of the NotifyDrivers platform.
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
                Please read these Terms carefully before using NotifyDrivers. By creating an account
                or using our platform, you agree to be bound by these Terms. If you do not agree, do
                not use the service.
              </p>
            </div>

            {/* ── Section 1 ── */}
            <h2>1. About NotifyDrivers</h2>
            <p>
              NotifyDrivers is a vehicle communication platform operated by NotifyDrivers Ltd,
              registered in England &amp; Wales. The platform enables registered vehicle owners to
              receive anonymous notifications from members of the public via a QR sticker placed on
              their vehicle.
            </p>

            {/* ── Section 2 ── */}
            <h2>2. Eligibility</h2>
            <ul>
              <li>You must be 18 or older to create a NotifyDrivers account</li>
              <li>You must be based in the United Kingdom (during the initial launch phase)</li>
              <li>You must provide accurate, complete information during registration</li>
              <li>One account per person — accounts are non-transferable</li>
            </ul>

            {/* ── Section 3 ── */}
            <h2>3. The Service</h2>

            <h3>3.1 What We Provide</h3>
            <p>
              NotifyDrivers provides a QR-based anonymous communication layer between vehicle owners
              and the public. The service includes: QR sticker issuance, AI-moderated message
              delivery, multi-channel notifications (WhatsApp, SMS, push), and smart reply
              functionality.
            </p>

            <h3>3.2 What We Do Not Provide</h3>
            <ul>
              <li>
                We are not an emergency service — do not rely solely on NotifyDrivers in a
                life-threatening situation. Always contact 999 first
              </li>
              <li>
                We do not guarantee message delivery — network outages or third-party service
                failures may affect delivery
              </li>
              <li>We do not provide legal advice regarding parking disputes or traffic offences</li>
            </ul>

            {/* ── Section 4 ── */}
            <h2>4. Acceptable Use</h2>
            <p>You must not use NotifyDrivers to:</p>
            <ul>
              <li>Send threatening, abusive, harassing, or discriminatory messages</li>
              <li>Impersonate another person or organisation</li>
              <li>Attempt to identify or locate a vehicle owner using the platform</li>
              <li>Use automated tools to scan QR codes at scale</li>
              <li>Circumvent or attempt to reverse-engineer any part of the platform</li>
              <li>Use the platform for commercial purposes without our written consent</li>
            </ul>
            <p>
              Our AI moderation system filters messages before delivery. Attempting to bypass
              moderation is a breach of these Terms and may result in account suspension.
            </p>

            {/* ── Section 5 ── */}
            <h2>5. QR Stickers</h2>
            <ul>
              <li>QR stickers are issued to the registered account holder and are linked to a specific vehicle.</li>
              <li>Stickers must only be placed on vehicles you own or have permission to modify.</li>
              <li>Do not place stickers on vehicles belonging to others without consent.</li>
              <li>Replacement stickers are available subject to verification.</li>
              <li>NotifyDrivers stickers must not be reproduced, copied, or used outside the platform.</li>
            </ul>

            {/* ── Section 6 ── */}
            <h2>6. Subscriptions and Billing</h2>
            <ul>
              <li>Paid plans are billed monthly or annually as selected at signup.</li>
              <li>All prices are shown exclusive of VAT. UK customers are subject to 20% VAT.</li>
              <li>You may cancel at any time — cancellation takes effect at the end of your billing period.</li>
              <li>We reserve the right to change pricing with 30 days' notice to existing subscribers.</li>
              <li>
                You may cancel your subscription at any time. Cancellation will take effect at the
                end of your current billing period, and you will not be charged again. You will
                continue to have access to the service until the end of that period.
              </li>
              <li>
                All subscription payments are non-refundable once the billing period has started.
                This includes partial months, unused time, or lack of usage of the service.
              </li>
            </ul>

            {/* ── Section 7 ── */}
            <h2>7. Intellectual Property</h2>
            <p>
              All intellectual property rights in and to the NotifyDrivers platform, including but
              not limited to its software, source code, algorithms, databases, user interfaces,
              design elements, text, graphics, logos, trademarks, domain names, audio-visual
              content, and overall look and feel (collectively, the "Platform Content"), are owned by
              or licensed to NotifyDrivers Ltd and are protected by applicable intellectual property
              laws in the United Kingdom and internationally.
            </p>
            <p>
              You are granted a limited, non-exclusive, non-transferable, revocable licence to access
              and use the platform strictly for its intended personal or business use, in accordance
              with these Terms and Conditions. This licence does not grant you any ownership rights in
              the Platform Content.
            </p>
            <p>Except where expressly permitted in writing by NotifyDrivers Ltd, you agree not to:</p>
            <ul>
              <li>copy, reproduce, modify, adapt, translate, or create derivative works from any part of the Platform Content.</li>
              <li>distribute, transmit, publish, display, perform, or commercially exploit any Platform Content.</li>
              <li>reverse engineer, decompile, disassemble, or otherwise attempt to extract source code or underlying algorithms.</li>
              <li>remove, obscure, or alter any copyright, trademark, or other proprietary notices.</li>
              <li>use any part of the Platform Content for competing services or commercial purposes.</li>
            </ul>
            <p>
              All trademarks, service marks, and trade names displayed on the platform, including
              "NotifyDrivers", are the property of NotifyDrivers Ltd or its licensors. Unauthorised
              use is strictly prohibited.
            </p>
            <p>
              You retain ownership of any personal data or content you submit to the platform ("User
              Content"). By submitting such content, you grant NotifyDrivers Ltd a worldwide,
              non-exclusive, royalty-free licence to use, process, store, reproduce, and display that
              content solely for the purposes of operating, improving, and delivering the service,
              including AI processing, message routing, moderation, and analytics, in accordance with
              our Privacy Policy.
            </p>
            <p>
              You confirm that you have all necessary rights to any User Content you submit and that
              such content does not infringe the rights of any third party.
            </p>
            <p>
              NotifyDrivers Ltd reserves the right to take appropriate legal action against any
              unauthorised use, infringement, or misuse of its intellectual property.
            </p>

            {/* ── Section 8 ── */}
            <h2>8. Liability</h2>
            <p>To the maximum extent permitted by UK law:</p>
            <ul>
              <li>NotifyDrivers is provided "as is" without warranties of any kind.</li>
              <li>We are not liable for indirect, incidental, or consequential losses.</li>
              <li>Our total liability to you in any 12-month period shall not exceed the amount you paid us in that period.</li>
              <li>Just to be clear, these Terms are between you and us. Nothing in these Terms will entitle any third party other than the Service Provider to anything.</li>
              <li>You may be protected by mandatory consumer protection laws and regulations, which guarantee you rights that no company's terms can overrule. If there is any inconsistency between those laws and regulations and these Terms, such mandatory consumer protection laws and regulations will override.</li>
              <li>Nothing in these Terms limits liability for death or personal injury caused by negligence, fraud, or any other liability that cannot be excluded by law.</li>
            </ul>

            {/* ── Section 9 ── */}
            <h2>9. Termination</h2>
            <p>
              We may suspend or terminate your account immediately if you breach these Terms, abuse
              the platform, or engage in fraudulent activity. You may close your account at any time
              from your account settings. Upon termination, your data will be handled in accordance
              with our{" "}
              <a href="/privacy">Privacy Policy</a>.
            </p>

            {/* ── Section 10 ── */}
            <h2>10. Service Suspension, Termination, or Closure</h2>
            <p>
              We reserve the right to suspend, discontinue, or terminate the NotifyDrivers platform
              or any part of the service at any time, for any reason, including but not limited to
              business, operational, financial, or regulatory reasons.
            </p>
            <p>
              Where reasonably practicable, we will provide advance notice to users of any permanent
              discontinuation of the service.
            </p>
            <p>In the event that the service is discontinued:</p>
            <ul>
              <li>all active subscriptions will terminate at the end of the current billing period;</li>
              <li>no further charges will be made after the date of discontinuation;</li>
              <li>access to the platform may be withdrawn immediately or after a specified notice period.</li>
            </ul>

            {/* ── Section 11 ── */}
            <h2>11. Limitation of Liability on Service Closure</h2>
            <p>To the fullest extent permitted by law, NotifyDrivers Ltd shall not be liable for:</p>
            <ul>
              <li>any loss of access to the platform following its suspension or discontinuation;</li>
              <li>any loss of data, messages, or account history resulting from service closure;</li>
              <li>any indirect or consequential losses, including loss of business, revenue, or opportunity.</li>
            </ul>
            <p>Nothing in this clause excludes or limits liability where it would be unlawful to do so, including liability for:</p>
            <ul>
              <li>death or personal injury caused by negligence;</li>
              <li>fraud or fraudulent misrepresentation;</li>
              <li>any other liability that cannot be excluded under applicable law.</li>
            </ul>

            {/* ── Section 12 ── */}
            <h2>12. Governing Law</h2>
            <p>
              These Terms are governed by the laws of England and Wales. Any disputes shall be
              subject to the exclusive jurisdiction of the courts of England and Wales.
            </p>

            {/* ── Section 13 ── */}
            <h2>13. Changes to These Terms</h2>
            <p>
              We may update these Terms from time to time. We will provide 30 days' notice of
              material changes to registered users. Continued use of the service after the effective
              date constitutes acceptance.
            </p>

            {/* ── Section 14 ── */}
            <h2>14. Contact</h2>
            <p>
              NotifyDrivers Ltd ·{" "}
              <a
                href="mailto:contact@notifydrivers.co.uk"
                className="text-primary font-semibold text-sm hover:underline"
              >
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
