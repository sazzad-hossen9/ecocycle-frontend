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

### Design System (Strict 3-Color Green System)
- **Hero Green:** `#0c6b47` (`--primary`), hover `#095437` (`--primary-hover`), soft tint `#e6f2ec` (`--muted`).
- **Clean Neutral Surfaces:** `#f7faf8` (`--background`), `#ffffff` (`--surface`), hairline borders `#d1ddd6` / `#b1c5ba`.
- **Deep Ink:** `#0d1f17` (`--foreground`), secondary ink `#3c5247` (`--muted-foreground`).
- **Semantic Danger Only:** `#9f1d1d` / `#fef2f2` reserved strictly for destructive errors and validation failures.
- Keep status badges, charts, and dashboard components inside this green-to-charcoal palette. Avoid rainbow badge/chart hues.

### Typography Scale
- Font family: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`, `800`).
- Base body: `16px` (`1rem`), `line-height: 1.6`.
- Hero display `h1`: `clamp(2.6rem, 5vw, 4.15rem)`, `font-weight: 800`, tight display tracking (`-0.035em`).
- Section `h2`: `text-3xl sm:text-4xl lg:text-[2.65rem]`, `font-weight: 700`.
- Card headings `h3`: `text-xl`, `font-weight: 700`.

### Motion Architecture (Three.js Removed)
- Three.js (`three`, `@types/three`, `three-eco-loop.tsx`) has been permanently removed for faster load times and cleaner UX.
- Use **GSAP + ScrollTrigger** (`gsap.context()`, `gsap.matchMedia()`, proper cleanup) for hero entrances and sticky scroll storytelling (`HowItWorksScroll`).
- Use **Motion (`framer-motion`)** for micro-interactions, modals, tabs, drawers, wizard transitions, and restrained `whileInView` reveals.
- Always honor `prefers-reduced-motion` and pause canvas/ambient loops (`AmbientLeaves`, `AwarenessCanvas`) when offscreen or when the tab is hidden.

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
