# TableBridge

**Real-time food rescue powered by gamified community action.** Team Nexio, NEXUS 2026 UI/UX, Round 2.

TableBridge connects hotel/banquet surplus (donors) with nearby volunteers and pre-confirmed recipients
(elders' homes, shelters) inside the food's safe window.

## Open the prototype

**Live link:** _TBD: add the Vercel URL after the first deploy_

- Opens in any browser. **No password, no install.**
- **On a laptop you see three phones side by side.** Tap each splash screen, then log in to one as Donor, one as
  Recipient and one as Volunteer (no password). A donation listed on one phone appears on the others straight away.
- The bar at the top says whose turn is next: listing → recipient pre-confirm → volunteer match →
  hotel QR handover → delivery scan → Impact Passport.
- **On a phone** it runs full-screen. Use Account → Log out to switch role.
- **Exception scenarios** (unsafe food, no volunteer, late delivery) are in the top bar, or on the login screen on a
  phone. Poor connectivity is in each phone's Account tab.
- **Reset demo** in the top bar clears everything (stored only in your browser).

| Role | Persona (fictional) | Route |
|---|---|---|
| Donor | Rohan, Banquet Manager | `/donor` |
| Recipient | Kamala, Elders' Home Matron | `/recipient` |
| Volunteer | Kavindu, Student Rider | `/volunteer` |

## Honesty notes

- **All data is synthetic.** People, hotels, shelters and locations are fictional.
- **AI matching is simulated** with transparent weighted rules (`src/core/matching/rules.ts`).
  Each match shows a "Why this match" explanation.
- **Food safety is deterministic** (`src/core/safety/foodSafety.ts`), never AI.
- QR scanning, SMS, GPS and routing are simulated on the web build.
- Sinhala/Tamil strings are drafts pending native-speaker review.
- Impact factors (e.g. CO₂e per kg) are labelled assumptions until cited.

## Tech

One **Expo (React Native) + Expo Router + TypeScript** codebase:

- **Now:** exported as a static web app (`npm run build:web` → `dist/`) and hosted.
- **Later:** the same screens build into an Android/iOS app with EAS. Business logic in `src/core` is
  pure TypeScript and carries over unchanged.

```bash
npm install
npm run web         # dev server in the browser
npm test            # unit tests for matching, safety and points
npm run typecheck
npm run build:web   # static build in dist/
```

## Structure

```
src/
  app/          screens (Expo Router: each file is a route)
    donor/      listing, safety check, handover QR
    recipient/  pre-confirm offers, language toggle, SMS preview
    volunteer/  mission feed, mission flow, passport, leaderboard
    exceptions/ stress-test scenarios
  core/         pure TS: donation workflow, matching, food safety, gamification, forecast
  data/         synthetic seed data
  store/        shared state (zustand), persisted locally
  components/   UI kit, role navigation bars, QR, timeline
  demo/         three-phone stage, presenter bar, exception set-ups
  theme/        design tokens
  i18n/         en / si / ta
tests/core/     unit tests
docs/           report, usability testing, demo script, disclosures
```

## Deploy (Vercel)

Import the GitHub repo in Vercel. `vercel.json` sets the build command (`npx expo export --platform web`),
the output (`dist`) and the SPA rewrites. No environment variables are needed.
