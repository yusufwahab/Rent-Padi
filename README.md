# Rentpadi

A property rental web app for Nigeria: browse verified homes to rent, shortlet or buy, and message the agent directly.

**This is the frontend only.** There is no backend, API, database or third-party service. All data comes from local mock services that keep their state in your browser (`localStorage` for data, IndexedDB for uploaded photos). A backend will be added later; see [BACKEND_NOTES.md](BACKEND_NOTES.md).

## Run it

```bash
npm install
npm run dev
```

No environment variables, keys or accounts are needed. Open the URL Vite prints. The app opens on the splash screen, then onboarding (first visit only), exactly like the Figma flow: splash, onboarding, sign up / login, home, details, profile, bio-data, messages.

### Demo accounts

All accounts accept the demo password **`demo1234`** (passwords are never stored).

| Role   | Email                  |
| ------ | ---------------------- |
| Renter | `renter@rentpadi.test` |
| Agent  | `agent@rentpadi.test`  |
| Admin  | `admin@rentpadi.test`  |

The floating **Demo** button opens a panel to switch accounts, reset the demo data, and (in development only) make every request fail so you can see the error states.

## Scripts

| Command                | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Start the dev server                          |
| `npm run build`        | Type-check and build for production           |
| `npm run preview`      | Serve the production build                    |
| `npm run typecheck`    | TypeScript (`strict`)                         |
| `npm run lint`         | ESLint                                        |
| `npm run format`       | Prettier                                      |
| `npm test`             | Unit and component tests (Vitest)             |
| `npm run test:e2e`     | Playwright flows (builds and previews the app) |

First time running Playwright: `npx playwright install chromium`.

## Structure

```
src/
  app/          router, providers, layouts, session, demo panel
  assets/       compressed WebP images
  components/   shared UI (Button, TextField, PropertyCard, ...)
  config/       site details and feature flags  <- edit this
  features/     onboarding, auth, properties, messages, profile, agent, admin, ...
  lib/          formatters, storage, photo helpers
  mocks/        sample data
  services/     typed interfaces and the mock implementations
  types/        data types and Zod schemas
```

**Swapping in a real backend:** `src/services/index.ts` is the only file that chooses an implementation. Implement the interfaces in `src/services/types.ts` and export them from there. No screen imports mock data directly.

`scripts/optimize-images.mjs` regenerates `src/assets/images` from the original photos in the project root.

## Deploying to Vercel

Import the repo in Vercel (framework: Vite). `vercel.json` rewrites every path to `index.html` so refreshing any route works. Build command `npm run build`, output `dist`.

## Known limitations

- Link previews (WhatsApp, social) are generic because this is a single-page app. Per-page previews need pre-rendering or server rendering later.
- Everything runs in the browser, so permission checks in the mock are for demonstration only. They are **not security**.
- Lighthouse on a production build scores 100 for accessibility and best practices in our local run. We could not get a trustworthy mobile performance number on the development machine (see DECISIONS.md), so measure on the deployed site.

## What you still need to supply

- **Contact details** (phone, email, address) in `src/config/site.ts`. The contact bar and contact page lines stay hidden until set.
- **Social links** in `src/config/site.ts` (each one hides until it has a URL).

- **Legal text** for `/privacy` and `/terms` (clearly marked placeholders for now).
- **Real listings and photos** to replace the sample Lagos listings, which use made-up agents and obviously fake phone numbers.

## Install as an app (PWA)

Rentpadi can be added to a phone's home screen. After a few seconds on the site, an install card appears (Chrome and Edge show a one-tap **Install app** button; Safari on iPhone shows the "Share, then Add to Home Screen" steps). Opening the icon launches the app straight into Home, full screen. If dismissed, it stays away for 7 days, and it never shows once installed.

Files: `public/manifest.webmanifest`, `public/sw.js` (caches only this site's own files, registered in production builds only), icons in `public/icons` (regenerate with `node scripts/make-icons.mjs`), and `src/app/InstallPrompt.tsx`. Installing needs HTTPS, which Vercel provides (localhost also works).
