# Disclosures (draft for report section 06)

## Libraries & frameworks

| Name | Use | License |
|---|---|---|
| Expo / Expo Router | App framework, routing, web export | MIT |
| React, React Native, React Native Web | UI | MIT |
| zustand | State management | MIT |
| react-native-qrcode-svg, react-native-svg | QR rendering | MIT |
| @react-native-async-storage/async-storage | Local persistence | MIT |
| Figtree (via @expo-google-fonts/figtree, expo-font) | Typeface | SIL OFL 1.1 (font), MIT (expo-font) |
| expo-clipboard | Copying the handover receipt | MIT |
| tsx | Running unit tests | MIT |

Icons and the logo mark are drawn by us in code (`src/components/icons.tsx`).

## Data

All people, hotels, shelters, coordinates and numbers in the prototype are **synthetic**. No real personal data.

## Assumptions to replace or cite before submission

- Vehicle capacities (`src/core/matching/rules.ts`)
- Night ETA speed of 25 km/h (`src/core/geo.ts`)
- Food-safety thresholds: 4 h window, 60°C / 5°C (`src/core/safety/foodSafety.ts`)
- CO₂e per kg food of 2.5 (`src/core/gamification/impact.ts`)
- Demo time is fixed at 10 PM, so squad missions count as night missions (`src/core/workflow.ts`)
- 4 kg per tray when the hotel has not weighed the food (`src/app/donor/new-listing.tsx`)
- 25 min to find a rider and reach the hotel, 5 min to load (`src/core/workflow.ts`)
- Surplus rates per event type (`src/core/prediction/surplusForecast.ts`)

## AI tools used

- Claude (Anthropic) via Claude Code: code scaffolding, first-draft Sinhala/Tamil strings (pending native review).
- _Add any others the team used._

## Team roles

| Member | Role |
|---|---|
| | |

## Privacy note

The prototype stores data only in the viewer's browser (localStorage). There is no server, no analytics and no login.
"Open in Maps" opens Google Maps at an approximate area, because every address is fictional.
