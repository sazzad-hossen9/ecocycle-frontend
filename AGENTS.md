<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


<!-- BEGIN:ecocycle-engineering-guidelines -->

## EcoCycle Engineering & Design Guidelines

### Design System (Light/Dark Mode + Neutrals & 3 Brand Colors)
- **Theme Engine:** Class-based dark mode via `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `storageKey="ecocycle-theme"`, `suppressHydrationWarning` on `<html>`), Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));`, animated Sun/Moon `ThemeToggle` in Navbar, mobile menu, AuthShell, and all 3 dashboard headers.
- **3 Distinct Brand Colors:**
  1. **Primary — Eco Emerald / Forest Green:** `#0c6b47` (Light) / `#22c55e` (Dark) — brand identity, active states, structural highlights.
  2. **Secondary — Warm Amber / Sunburst Gold:** `#d97706` (Light) / `#f59e0b` (Dark) — primary CTAs, ratings/stars, attention badges, unread counters.
  3. **Tertiary — Fresh Teal / Sky-Mint:** `#0f766e` (Light) / `#2dd4bf` (Dark) — secondary accents, data visualizations, feature badges.
- **Layered Neutrals:**
  - Light: `--background` `#f6f8f6`, `--surface` `#ffffff`, `--surface-soft` `#eef5f1`, `--surface-alt` `#f9f6f0`, `--foreground` `#0d1f17`, `--border` `#d2ded7`.
  - Dark: `--background` `#080d0b`, `--surface` `#101915`, `--surface-soft` `#0c1411`, `--surface-alt` `#131c17`, `--foreground` `#f2f7f4`, `--border` `#1e2e27`.
- **Semantic Danger Only:** `#b42318` / `#f87171` reserved strictly for destructive errors and validation failures.
- Keep charts (`AdminAnalyticsCharts`, `OperatorDashboardPage`) theme-aware via `useTheme()` with readable dark gridlines, axis ticks, and tooltips.

### Typography Scale (Dual-Font Display H1)
- Font families: `Plus Jakarta Sans` (`400..800`) + `Instrument Serif` (normal + italic, `.font-serif-display`).
- Base body: `16px` (`1rem`), `line-height: 1.6`.
- Homepage Hero `h1`: dual-font & dual-color editorial centerpiece combining `Plus Jakarta Sans` 800 (primary ink) with `Instrument Serif` italic (`var(--primary)` accent).
- Section `h2`: `text-3xl sm:text-4xl lg:text-[2.65rem]`, `font-weight: 700`.
- Always keep base element color rules inside `@layer base` in `globals.css` so utility classes like `text-white` or `text-[var(--secondary)]` are never overridden.

### Motion Architecture (Three.js Removed)
- Three.js (`three`, `@types/three`, `three-eco-loop.tsx`) has been permanently removed for faster load times and cleaner UX.
- **Session Intro Preloader (`IntroPreloader`):** ~1.25s brand curtain reveal shown once per session (`sessionStorage: "ecocycle_intro_seen"`), skipped under `prefers-reduced-motion`, hydration-safe via `useSyncExternalStore`.
- **GSAP + ScrollTrigger** (`gsap.context()`, `gsap.matchMedia()`, proper cleanup) for hero staggered entrances and sticky scroll storytelling (`HowItWorksScroll`).
- **Motion (`framer-motion`)** for `CountUp` counters, `layoutId` tab indicators, modals, `ProfilePopover`, `ThemeToggle`, and restrained `whileInView` reveals.
- Always honor `prefers-reduced-motion`, pause ambient canvases (`AmbientLeaves`, `AwarenessCanvas`) when offscreen/hidden, and redraw them on theme class change via `MutationObserver`.

### Brand Identity & Strict Data Honesty Rules
- **Bespoke Logo:** Use `<EcoCycleLogo />` / `<EcoCycleMark />` from `components/shared/ecocycle-logo.tsx` (paired with `app/icon.svg` favicon) across Navbar, Footer, AuthShell, all 3 dashboard shells, and `IntroPreloader` — never fall back to a generic Lucide icon as the primary logo.
- **No Fake Stats or Reviews:** Homepage statistics (`#platform-metrics`) and hero rate/center badges MUST come exclusively from live MongoDB public endpoints (`/api/v1/categories/public`, `/api/v1/areas/public`, `/api/v1/recycling-centers/public`). Never hardcode fallback counts or fabricated ratings (e.g., `4.9★`).
- **Illustrative Scenarios Only:** `PublicReviews` MUST clearly disclose `"Illustrative preview — live reviews coming soon"` and never label illustrative scenarios as `"Verified Customer"` or display fake aggregate ratings.

### High-Trust Homepage & Account UX
- Homepage `/` alternates surfaces cleanly across Hero (dual-font `<h1>`, Warm Amber CTA, orbital eco SVG backdrop, `HeroMedia` live overlap cards, live DB trust strip), Categories, Why EcoCycle, 5-step GSAP Timeline (`HowItWorksScroll`), Awareness, Quick Sorting Guide (`layoutId`), **`PublicReviews`** (honest illustrative scenarios), Coverage + Partner Centers + AI Spotlight, and a dark forest-green Final CTA band right before the Footer.
- **`CatalogEmptyState`:** Reusable illustrated empty/filter-empty state for `/services` and `/waste-categories`.
- **`ProfilePopover` & `ProfileEditor`:** Accessible popover in Navbar & all 3 dashboard headers (avatar/initials, name, email, role badge, Dashboard, Profile, Notifications, inline Light/Dark toggle, Sign out). Real Cloudinary circular avatar upload (`POST /api/v1/uploads/image` `folder: "profiles"` + `PATCH /api/v1/users/me`) on `/dashboard/profile`, `/operator/profile`, and `/admin/profile`, synced live via `ecocycle:profile-updated`.

### Photography Asset Standard
- Use crisp, authentic, high-resolution **real-world photography** hosted on Cloudinary (`res.cloudinary.com/dlip3ev2/image/upload/...`).
- Do not use AI-looking synthetic renders, broken hotlinks, or watermarked stock assets.
- Keep uniform aspect ratios (`4:3` hero, `16:10` category/service cards) rendered via `next/image`.

### Production Architecture
- **Frontend:** Vercel (`ecocycle-frontend`, `https://ecocycle-frontend-theta.vercel.app`).
- **Backend:** Vercel Node.js serverless (`ecocycle-backend`, `https://ecocycle-backend-rho.vercel.app`).
- **Database:** MongoDB Atlas `ecocycle_prod` (separate from `ecocycle_dev`), guarded by `connectToDatabase()` readiness check in `backend/src/serverless.ts`.
- **Auth & Payments:** Better Auth (email/password + Google OAuth) + RS256 15m JWTs + RBAC (`ADMIN`, `OPERATOR`, `CUSTOMER`); SSLCommerz in `SANDBOX` mode with server-side idempotent verification and `LIVE`-only revenue rules.

### Code Quality & Commits
- Keep TypeScript strict (`tsc --noEmit`), ESLint clean (`npm run lint`), and production builds passing before pushing.
- Never commit `.env`, `.env.local`, credentials, or demo passwords.
- Use focused conventional commits (e.g., `feat(ui): ...`, `fix(serverless): ...`, `docs: ...`) and push frontend and backend repos independently.

<!-- END:ecocycle-engineering-guidelines -->
