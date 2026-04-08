# NotifyDrivers — Next.js Website

AI-Powered Vehicle Communication & Safety Platform.

## Quick Start

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Routes

| Route | Page |
|-------|------|
| `/` | Home (hero, car animation, UK map) |
| `/about` | About Us |
| `/product` | Product (how it works, AI features) |
| `/contact` | Contact Us + FAQ |
| `/pricing` | Pricing plans |
| `/signup` | Sign In / Create Account |
| `/dashboard` | Driver Dashboard |
| `/alert/[token]` | QR Scanner Landing (dynamic) |
| `/privacy` | Privacy Policy |
| `/terms` | Terms of Service |
| `/cookies` | Cookie Policy |

## Fixes Applied (v2)

- ✅ All Cloudflare email protection removed — real `hello@notifydrivers.co.uk` links
- ✅ All `.html` navigation converted to Next.js routes (`/about`, `/product`, etc.)
- ✅ Alert route is dynamic: `/alert/[token]` not `/alert`
- ✅ Tailwind CDN included in layout for mobile responsiveness
- ✅ Material Symbols + Google Fonts loaded in root layout
- ✅ Scroll reveal, FAQ toggle, mobile menu all handled in HtmlPage component
- ✅ Viewport meta tag properly set

## Mobile Responsiveness

The Tailwind CDN is loaded via `next/script` in `layout.tsx` with `strategy="beforeInteractive"`.
This ensures ALL Tailwind responsive classes (md:, lg:, etc.) work correctly even inside
`dangerouslySetInnerHTML` content. This is a migration bridge — remove once pages are converted to JSX.

## Deployment

```bash
# Vercel (recommended)
npx vercel

# Or build for any host
npm run build
npm start
```

## Next Steps for Full React Migration

1. Extract shared `Header.tsx` and `Footer.tsx` components
2. Convert pages from `dangerouslySetInnerHTML` to proper JSX
3. Replace `onclick` handlers with React event handlers
4. Replace base64 images with Next.js `Image` component
5. Add API routes for contact form + waitlist
6. Add authentication for dashboard/signup
7. Add Stripe integration for pricing
8. Remove Tailwind CDN once all pages are JSX
